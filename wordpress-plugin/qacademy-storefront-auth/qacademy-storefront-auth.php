<?php
/**
 * Plugin Name: Q Academy Storefront Authentication
 * Description: Secure POST-based authentication for the Q Academy React storefront.
 * Version: 1.0.1
 * Requires PHP: 7.4
 */

defined( 'ABSPATH' ) || exit;

final class QAcademy_Storefront_Auth {
	const REST_NAMESPACE = 'qacademy-auth/v1';
	const SESSION_COOKIE = '__Host-qacademy_session';
	const SESSION_TTL = 1209600;

	public function register() {
		add_action( 'rest_api_init', array( $this, 'register_routes' ) );
		add_filter( 'rest_pre_serve_request', array( $this, 'send_cors_headers' ), 1000, 4 );
	}

	public function register_routes() {
		register_rest_route(
			self::REST_NAMESPACE,
			'/login',
			array(
				'methods'             => WP_REST_Server::CREATABLE,
				'callback'            => array( $this, 'login' ),
				'permission_callback' => '__return_true',
			)
		);
		register_rest_route(
			self::REST_NAMESPACE,
			'/register',
			array(
				'methods'             => WP_REST_Server::CREATABLE,
				'callback'            => array( $this, 'register_user' ),
				'permission_callback' => '__return_true',
			)
		);
		register_rest_route(
			self::REST_NAMESPACE,
			'/me',
			array(
				'methods'             => WP_REST_Server::READABLE,
				'callback'            => array( $this, 'current_user' ),
				'permission_callback' => '__return_true',
			)
		);
		register_rest_route(
			self::REST_NAMESPACE,
			'/logout',
			array(
				'methods'             => WP_REST_Server::CREATABLE,
				'callback'            => array( $this, 'logout' ),
				'permission_callback' => '__return_true',
			)
		);
	}

	public function login( WP_REST_Request $request ) {
		$origin_error = $this->require_allowed_origin( $request );
		if ( is_wp_error( $origin_error ) ) {
			return $origin_error;
		}

		$body = $this->json_body( $request );
		if ( is_wp_error( $body ) ) {
			return $body;
		}

		$username = isset( $body['username'] ) && is_string( $body['username'] )
			? sanitize_text_field( $body['username'] )
			: '';
		$password = isset( $body['password'] ) && is_string( $body['password'] )
			? $body['password']
			: '';

		if ( '' === $username || '' === $password || strlen( $password ) > 4096 ) {
			return new WP_Error( 'qacademy_auth_invalid_input', 'Enter your username and password.', array( 'status' => 400 ) );
		}

		$rate_limit = $this->check_rate_limit( 'login', 10, 15 * MINUTE_IN_SECONDS, false );
		if ( is_wp_error( $rate_limit ) ) {
			return $rate_limit;
		}

		$user = wp_signon(
			array(
				'user_login'    => $username,
				'user_password' => $password,
				'remember'      => true,
			),
			is_ssl()
		);

		if ( is_wp_error( $user ) ) {
			$this->increment_rate_limit( 'login', 15 * MINUTE_IN_SECONDS );
			return new WP_Error(
				'qacademy_auth_invalid_credentials',
				'Invalid username or password.',
				array( 'status' => 401 )
			);
		}

		$session = $this->create_session( $user );
		if ( is_wp_error( $session ) ) {
			wp_logout();
			return $session;
		}

		$this->clear_rate_limit( 'login' );

		return new WP_REST_Response(
			array(
				'authenticated' => true,
				'user'          => $this->user_payload( $user ),
			),
			200
		);
	}

	public function register_user( WP_REST_Request $request ) {
		$origin_error = $this->require_allowed_origin( $request );
		if ( is_wp_error( $origin_error ) ) {
			return $origin_error;
		}

		if ( ! get_option( 'users_can_register' ) ) {
			return new WP_Error( 'qacademy_auth_registration_disabled', 'Account registration is currently unavailable. Please contact Q Academy.', array( 'status' => 403 ) );
		}

		$body = $this->json_body( $request );
		if ( is_wp_error( $body ) ) {
			return $body;
		}

		$rate_limit = $this->check_rate_limit( 'register', 5, HOUR_IN_SECONDS );
		if ( is_wp_error( $rate_limit ) ) {
			return $rate_limit;
		}

		$display_name = isset( $body['displayName'] ) && is_string( $body['displayName'] )
			? sanitize_text_field( $body['displayName'] )
			: '';
		$username = isset( $body['username'] ) && is_string( $body['username'] )
			? sanitize_user( $body['username'], false )
			: '';
		$email = isset( $body['email'] ) && is_string( $body['email'] )
			? sanitize_email( $body['email'] )
			: '';
		$password = isset( $body['password'] ) && is_string( $body['password'] )
			? $body['password']
			: '';

		if ( '' === $display_name || strlen( $display_name ) > 120 ) {
			return new WP_Error( 'qacademy_auth_invalid_name', 'Enter your full name.', array( 'status' => 400 ) );
		}
		if ( ! validate_username( $username ) || strlen( $username ) < 3 || username_exists( $username ) ) {
			return new WP_Error( 'qacademy_auth_invalid_username', 'Choose an available username with at least 3 characters.', array( 'status' => 400 ) );
		}
		if ( ! is_email( $email ) || email_exists( $email ) ) {
			return new WP_Error( 'qacademy_auth_invalid_email', 'Enter an available email address.', array( 'status' => 400 ) );
		}
		if ( strlen( $password ) < 12 || strlen( $password ) > 4096 ) {
			return new WP_Error( 'qacademy_auth_invalid_password', 'Choose a password with at least 12 characters.', array( 'status' => 400 ) );
		}

		$user_id = wp_insert_user(
			array(
				'user_login'   => $username,
				'user_pass'    => $password,
				'user_email'   => $email,
				'display_name' => $display_name,
				'role'         => 'subscriber',
			)
		);

		if ( is_wp_error( $user_id ) ) {
			return new WP_Error( 'qacademy_auth_registration_failed', 'We could not create your account. Check your details and try again.', array( 'status' => 400 ) );
		}

		return new WP_REST_Response(
			array(
				'success' => true,
				'message' => 'Your account was created. Please log in.',
			),
			201
		);
	}

	public function current_user() {
		$user = $this->session_user();
		if ( ! $user ) {
			return new WP_Error( 'qacademy_auth_unauthenticated', 'You are not signed in.', array( 'status' => 401 ) );
		}

		return new WP_REST_Response(
			array(
				'authenticated' => true,
				'user'          => $this->user_payload( $user ),
			),
			200
		);
	}

	public function logout( WP_REST_Request $request ) {
		$origin_error = $this->require_allowed_origin( $request );
		if ( is_wp_error( $origin_error ) ) {
			return $origin_error;
		}

		$token = isset( $_COOKIE[ self::SESSION_COOKIE ] ) && is_string( $_COOKIE[ self::SESSION_COOKIE ] )
			? wp_unslash( $_COOKIE[ self::SESSION_COOKIE ] )
			: '';
		if ( preg_match( '/\A[a-f0-9]{64}\z/', $token ) ) {
			delete_transient( $this->session_key( $token ) );
		}

		if ( ! $this->set_session_cookie( '', time() - HOUR_IN_SECONDS ) ) {
			return new WP_Error( 'qacademy_auth_logout_failed', 'We could not end your session. Please try again.', array( 'status' => 500 ) );
		}

		wp_logout();

		return new WP_REST_Response( array( 'success' => true ), 200 );
	}

	public function send_cors_headers( $served, $result, $request, $server ) {
		if ( 0 !== strpos( $request->get_route(), '/' . self::REST_NAMESPACE . '/' ) ) {
			return $served;
		}

		header_remove( 'Access-Control-Allow-Origin' );
		header_remove( 'Access-Control-Allow-Credentials' );
		header_remove( 'Access-Control-Allow-Methods' );
		header_remove( 'Access-Control-Allow-Headers' );

		$origin = $request->get_header( 'origin' );
		if ( ! is_string( $origin ) || ! in_array( $origin, $this->allowed_origins(), true ) ) {
			return $served;
		}

		header( 'Access-Control-Allow-Origin: ' . $origin );
		header( 'Access-Control-Allow-Credentials: true' );
		header( 'Access-Control-Allow-Methods: GET, POST, OPTIONS' );
		header( 'Access-Control-Allow-Headers: Content-Type' );
		header( 'Access-Control-Max-Age: 600' );
		header( 'Vary: Origin', false );

		return $served;
	}

	private function allowed_origins() {
		$origins = apply_filters(
			'qacademy_storefront_auth_allowed_origins',
			array(
				'https://qacademy.ca',
				'https://www.qacademy.ca',
				'https://staging.qacademy.ca',
				'https://qacademy-redesign.vercel.app',
				'http://localhost:5173',
				'http://localhost:5178',
			)
		);

		return is_array( $origins ) ? $origins : array();
	}

	private function require_allowed_origin( WP_REST_Request $request ) {
		$origin = $request->get_header( 'origin' );
		if ( ! is_string( $origin ) || ! in_array( $origin, $this->allowed_origins(), true ) ) {
			return new WP_Error( 'qacademy_auth_origin_denied', 'This storefront is not allowed to use account access.', array( 'status' => 403 ) );
		}

		if ( ! is_ssl() ) {
			return new WP_Error( 'qacademy_auth_https_required', 'Secure HTTPS is required for account access.', array( 'status' => 400 ) );
		}

		return true;
	}

	private function json_body( WP_REST_Request $request ) {
		$content_type = strtolower( (string) $request->get_header( 'content-type' ) );
		if ( 0 !== strpos( $content_type, 'application/json' ) ) {
			return new WP_Error( 'qacademy_auth_json_required', 'Send account details as JSON in the POST body.', array( 'status' => 415 ) );
		}

		$body = $request->get_json_params();
		if ( ! is_array( $body ) ) {
			return new WP_Error( 'qacademy_auth_invalid_body', 'The request body must be valid JSON.', array( 'status' => 400 ) );
		}

		return $body;
	}

	private function check_rate_limit( $action, $limit, $period, $increment = true ) {
		$key = $this->rate_limit_key( $action );
		$count = (int) get_transient( $key );

		if ( $count >= $limit ) {
			return new WP_Error( 'qacademy_auth_rate_limited', 'Too many attempts. Please wait and try again.', array( 'status' => 429 ) );
		}

		if ( $increment ) {
			set_transient( $key, $count + 1, $period );
		}

		return true;
	}

	private function increment_rate_limit( $action, $period ) {
		$key = $this->rate_limit_key( $action );
		set_transient( $key, (int) get_transient( $key ) + 1, $period );
	}

	private function clear_rate_limit( $action ) {
		delete_transient( $this->rate_limit_key( $action ) );
	}

	private function rate_limit_key( $action ) {
		$ip = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : 'unknown';
		return 'qaa_rl_' . substr( hash_hmac( 'sha256', $action . '|' . $ip, wp_salt( 'auth' ) ), 0, 40 );
	}

	private function create_session( WP_User $user ) {
		$token = bin2hex( random_bytes( 32 ) );
		$key = $this->session_key( $token );

		set_transient( $key, (int) $user->ID, self::SESSION_TTL );
		if ( ! $this->set_session_cookie( $token, time() + self::SESSION_TTL ) ) {
			delete_transient( $key );
			return new WP_Error( 'qacademy_auth_session_failed', 'We could not start a secure session. Please try again.', array( 'status' => 500 ) );
		}

		return true;
	}

	private function set_session_cookie( $value, $expires ) {
		if ( headers_sent() ) {
			return false;
		}

		return setcookie(
			self::SESSION_COOKIE,
			$value,
			array(
				'expires'  => $expires,
				'path'     => '/',
				'secure'   => true,
				'httponly' => true,
				'samesite' => 'None',
			)
		);
	}

	private function session_user() {
		$token = isset( $_COOKIE[ self::SESSION_COOKIE ] ) && is_string( $_COOKIE[ self::SESSION_COOKIE ] )
			? wp_unslash( $_COOKIE[ self::SESSION_COOKIE ] )
			: '';
		if ( ! preg_match( '/\A[a-f0-9]{64}\z/', $token ) ) {
			return false;
		}

		$user_id = get_transient( $this->session_key( $token ) );
		$user = $user_id ? get_user_by( 'id', (int) $user_id ) : false;
		if ( ! $user ) {
			delete_transient( $this->session_key( $token ) );
			$this->set_session_cookie( '', time() - HOUR_IN_SECONDS );
			return false;
		}

		return $user;
	}

	private function session_key( $token ) {
		return 'qaa_session_' . hash_hmac( 'sha256', $token, wp_salt( 'auth' ) );
	}

	private function user_payload( WP_User $user ) {
		return array(
			'id'          => (int) $user->ID,
			'displayName' => $user->display_name ? $user->display_name : $user->user_login,
			'username'    => $user->user_login,
		);
	}
}

( new QAcademy_Storefront_Auth() )->register();
