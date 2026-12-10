# Q Academy LMS API: integration spec

Reverse-engineered from the live qacademy.ca React build (CRA, `static/js/main.ab34a4e7.js`, plus its 29 lazy chunks fetched from `https://qacademy.ca/static/js/<id>.<hash>.chunk.js`) on 2026-11-28. Shapes marked **verified** were confirmed with a read-only GET. Everything marked **from code** was read from the bundle only. No POST, PUT or DELETE request was sent, and no account, cart or form submission was made.

Trimmed sample responses are in `docs/lms-api-samples/` (about 3 KB each; the larger ones are cut and stop being valid JSON at the end).

---

## 0. TL;DR for the rebuild

| Concern | How the current site does it |
|---|---|
| Auth | **There is no token.** `GET /user/v2/login?username=&password=` returns the WP user object. The client keeps `userID` in Redux persist (`localStorage["persist:user"]`) and sends `user_id` as a plain form field on later calls. No `Authorization` header or nonce, and no cookie auth (the default `fetch` sends no credentials). |
| Cart identity | WooCommerce Store API session. Each cart call returns `cookies` (the Woo session cookies, as an array). The client stores them in `cart.cartCookies` and posts them back as `cookies=JSON.stringify(cartCookies)` on the next call. `user_id` is also sent on add, view and update, so the server can save a copy of the cart (`user_cart_json_info`) against the user. |
| Body format | Nearly all POSTs use `multipart/form-data` (`FormData`, with no explicit Content-Type). The exceptions are landing-page registration, `payment/v2/landing-page`, `contact-bussiness`, forminator job-add (JSON), and nuvepro (`x-www-form-urlencoded`). |
| Checkout (CA) | `POST /lmscourses/v2/checkout` creates the Woo order and a **Stripe Checkout Session** on the server. The client redirects to `res.session.url`. Stripe returns to `/checkout-success?session_id=…` or `/checkout-failed?session_id=…`. The client then calls `get-checkout-session` and `payment`, clears the cart, and shows `/success_message` or `/failed_message`. Stripe Elements is loaded but never used to collect a card. |
| Checkout (IN) | Same flow, but it calls `/checkout-razorpay` and redirects to `res.paymentResponse.short_url`. |
| LMS hand-off | `window.location = <host>/wp-json/user/v2/bypasslogin?r<rand>&user_id=<id>&p=<rand>`. The server logs the user into WordPress (Tutor LMS) **using only `user_id`**. See the security notes in section 9. |
| CORS | Both hosts reflect any `Origin` and set `Access-Control-Allow-Credentials: true` (**verified**). A new origin such as a Vercel preview can call the API from the browser directly. |

---

## 1. Hosts and region switching

```ts
// module 3892 in main bundle
const IN_HOST = "https://learnqacdstg.wpenginepowered.com"; // named "stg", but this is the live India backend
const CA_HOST = "https://learn.qacademy.tech";              // Canada / default backend

type Region = "IN" | "CA";
const regionFromPath = (p: string): Region => (p.startsWith("/in") ? "IN" : "CA");
const getBaseUrl = () => regionFromPath(location.pathname) === "IN" ? IN_HOST : CA_HOST;
const routePrefix = () => regionFromPath(location.pathname) === "IN" ? "/in" : "";

// at boot (and on navigation)
localStorage.setItem("country", region);   // "IN" | "CA"
localStorage.setItem("baseUrl", host);     // written but never read back by the app
```

- All API base URLs come from `getBaseUrl()`, which looks at the URL path (`/in/...` means India). `localStorage.country` is read in a few places: the checkout endpoint choice, the currency symbol (`₹` for IN, `$` otherwise), and the bypass-login host.
- **Exceptions that are hard-coded:**
  - All **blog** calls always use `IN_HOST`. The CA host has only a single placeholder post (**verified**: `view-blog` on CA returns one "Blog Post Title" post, and `blog-categories-with-blogs` on CA returns `[]`).
  - `/checkout-failed` calls `get-checkout-session` on `CA_HOST` directly.
  - The bypass-login URL picks its host from `localStorage.country` (or from the path on the course page).
- Base path: `${host}/wp-json/`.

---

## 2. Client state (Redux Toolkit plus redux-persist, all in localStorage)

Persist configs: `{key:"user"}`, `{key:"cart"}`, `{key:"course"}`, `{key:"blog"}` and `{key:"lab"}`, all using localStorage. redux-persist stores each slice as `localStorage["persist:<key>"]`, a JSON object whose **values are themselves JSON strings**.

```ts
// localStorage["persist:user"]  (read directly by api code: JSON.parse(...).userID)
interface UserSlice {
  userData: WPUser | {};   // the full `data` object returned by login
  userName: string;        // data.username
  isLogin: 0 | 1;
  userID: number | 0;      // data.id
  loginLoading: 0 | 1;
}

// localStorage["persist:cart"]
interface CartSlice {
  cart: WooStoreCart | {};          // raw Woo Store API cart from the last cart response
  cartItems: { id: number; keyID: string; image?: string; price: string /* minor units */; name: string }[];
  coupons:   { code: string; discount: string /* minor units */ }[];
  cartCookies: unknown[];           // Woo session cookies echoed by the server, sent back as `cookies`
  lastOrder: { payload: CheckoutBody } | [];   // set after checkout (see order_id use)
  lastPayment: { payload: StripeSession } | [];
  userOrders: unknown[]; userOrderProducts: (string|number)[];
  cartRemoveLoading: boolean;
}
// Other keys: persist:course (category/tags/courses/course_details…), persist:blog, persist:lab
// localStorage["country"] = "IN" | "CA"; localStorage["baseUrl"] = host
```

Derived `cartItems` (reducer `ADD_CART_DATA`):

```ts
cartItems = body.items.map(i => ({ id: i.id, keyID: i.key, image: i.images[0]?.thumbnail, price: i.totals.line_total, name: i.name }));
coupons   = body.coupons.map(c => ({ code: c.code, discount: c.totals.total_discount }));
```

All money values in `cart` are **minor units** (Woo Store API), so the UI divides by 100. The cart page also backs GST out as `total/1.18`.

**Logout** clears the user slice (`isLogin=0`, `userData={}`, `userName=undefined`, `userID=0`), removes `localStorage["persist:cart"]`, and redirects to `routePrefix() || "/"`. No server call is made.

**Cookies:** the app sets none. Cloudflare sets `__cf_bm`. The Woo session lives in the `cookies` array in the payload, not in browser cookies.

---

## 3. Catalogue endpoints (GET, public)

### 3.1 `GET /lmscourses/v2/courses`
Host: region (`getBaseUrl()`). **Verified.**

```
GET {host}/wp-json/lmscourses/v2/courses?id=0&course_category=0&course_tag=0
GET {host}/wp-json/lmscourses/v2/courses?id={courseId}&course_category={termId}&course_tag={termId}
```
- All three params are numbers, with `0` meaning "any". The full list is about 4 MB on CA (196 courses) and about 2.2 MB on IN. **Cache it server-side and do not fetch it in the browser.**
- Response: `LmsCourse[]` (see the type below). Sample: `lms-api-samples/courses_ca.json`.

```ts
interface LmsCourse {
  ID: number | string;            // number in /courses, string in /courses-by-slug
  post_title: string; post_name: string /* slug */; post_content: string /* HTML */;
  post_status: "publish"; post_type: "courses"; post_date: string; guid: string;
  course_level: "beginner" | "intermediate" | "expert" | string;
  course_duration: { hours: number; minutes: number; seconds: number };
  course_price_type: "paid" | "free" | "" ;   // the client keeps only free/paid (any case)
  course_requirements: string[]; course_material_includes: string[]; course_benefits: string[];
  course_target_audience: string;
  course_settings: { maximum_students: number; content_drip_type: string };
  course_tutor_enable_qa: "yes" | "no"; course_is_public_course: "yes" | "no";
  course_started: string; course_certificate_template: string;
  video: { source: string; source_video_id: string; poster: string; source_external_url: string;
           source_shortcode: string; source_youtube: string; source_vimeo: string; source_embedded: string };
  images: WPPost[];               // images[0].guid = image URL
  topics: (WPPost & { lessions: WPPost[] })[];   // "lessions" spelling as-is
  pdfs: unknown[];
  sale_price: string; price: string; regular_price: string;  // major units as strings, e.g. "960"; may be ""
  product_id: string;             // WooCommerce product ID: this is what goes in the cart
  categories: WPTerm[]; cat_ids: number[]; category_names: string;   // comma list
  tags: WPTerm[]; tag_ids: number[];
}
interface WPTerm { term_id: number; name: string; slug: string; taxonomy: "course-category" | "course-tag"; description: string; parent: number; count: number; }
```

The client maps each course to: `{id: ID, categoryId: categories[0].term_id, categoryName, slug: post_name, categoryNames: category_names, description: post_content, name: post_title, image: images[0].guid, images, level: course_level, duration: course_duration, video_count: topics.length, video, sale_price, price, product_id, regular_price, course_requirements, course_material_includes, course_settings, course_target_audience, course_price_type, topics, course_benefits, tags}`.

Displayed price: `sale_price || regular_price`.

### 3.2 `GET /lmscourses/v2/courses-by-slug`
**Verified.** `GET {host}/wp-json/lmscourses/v2/courses-by-slug?course_name={slug}`, for example `course_name=powerbi`.
- Returns `LmsCourse[]`. It can contain **duplicates** (for `powerbi` it returned two items, the second with `course_price_type:""`). The client filters to items whose `course_price_type` is in `["free","paid","Paid","Free","PAID","FREE"]` and uses `[0]`. Sample: `slug_powerbi_ca.json`.
- Route on the site: `/course/:slug/:id?` (IN: `/in/course/...`).

### 3.3 `GET /lmscourses/v2/category-tag-courses`
**Verified.** `?time={Date.now()}` (cache-buster). It returns about 3.3 MB.

```ts
type CategoryTagCourses = (WPRestTerm & { courses: LmsCourse[]; tags: WPRestTerm[] })[];
interface WPRestTerm { id: number; count: number; description: string; link: string; name: string; slug: string; taxonomy: string; parent?: number; meta: []; _links: object }
```
CA categories: Corporate (`corporate`, 46), Self Paced (`selfpaced`, 62), Trending (`trending`, 61), Worksafe (`worksafe`, 63). The mega-menu also looks for the slugs `earn-a-certificate`, `earnadegree` and `earn-a-diploma`.

### 3.4 `GET /lmscourses/v2/tag-category-courses`
**Verified.** No params. `(WPRestTerm & { courses: LmsCourse[]; categories: WPRestTerm[] })[]`. Tags on CA: `arts`, `bigdata`, `business-and-marketing`, `cloud-computing`, `computerscience`, `datascience`, `featured`, `finance-retail-banking`, `informationtechnology`, `micro`.

### 3.5 Other GETs used by the course page (from code)
```
GET {host}/wp-json/lmscourses/v2/enrolled-courses?id={userID}/{Date.now()}   -> (number|string)[] course IDs the user owns
GET {host}/wp-json/tutorlms/v1/enroll-free-course?course_id={courseId}&user_id={userID}
    -> { message: "Enrollment successful" | string }   // success leads to /success_message, otherwise /failed_message
```
Note that `enrolled-courses` really does put `{userID}/{ts}` inside `id`. With `id=0/1` it returns `[]` (**verified**). Free enrolment is a **GET with side effects** that is protected only by `user_id`.

---

## 4. Blog endpoints (GET, always IN_HOST)

Base: `https://learnqacdstg.wpenginepowered.com/wp-json/lmscourses/v2/`

| Call | Response | Sample |
|---|---|---|
| `view-blog?ss=ss` | `{ blogs: { id: number; title: string; content: string /* Gutenberg HTML */; image: string \| null; date: "August 26, 2026"; post_name: string }[] }` (42 posts) | `viewblog_in.json` |
| `view-blog-details?id={post_name}&time={ms}` | `{ id: string; title; content; image; date; post_name }` | `blogdetail_slug.json` |
| `blogs-by-categories?category_id={termId}` | same shape as `view-blog` | `blogsbycat_in.json` |
| `blog-categories-with-blogs` | `{ category_id: number; category_name; category_slug; blogs: { id; title; image; created_date: null; post_name: null }[] }[]` | `blogcats_in.json` |
| `blog-categories` (unused by the site, exists) | `{ id; name; slug }[]` | `blogcats_list.json` |

**Gotcha (verified):** `view-blog-details` takes the **slug** in the `id` param, despite the name. `?id=9641` returns `404 {"code":"not_found","message":"Blog not found"}`. With no `id`, it returns an unrelated post. Site routes: `/blog` (list) and `/blog/:id`, where `:id` is the `post_name`.

---

## 5. Authentication

### 5.1 Sign up: `GET /user/v2/signup` (from code; not called)
```
GET {host}/wp-json/user/v2/signup?username={u}&password={p}&email={e}&display_name={fullName}
```
- The values are **not URL-encoded** by the current client (raw string concatenation). The rebuild should use `URLSearchParams`.
- Client validation: full name letters only; username `[A-Za-z0-9]` only; valid email; password at least 8 characters (the UI says 8 to 72).
- Response used: `{ success: boolean; message?: string }`. `success === false` shows `message`. Otherwise it shows "Account Created Successfully. Please login" and switches to the login tab. **The user is not logged in automatically.**

### 5.2 Log in: `GET /user/v2/login` (from code; not called)
```
GET {host}/wp-json/user/v2/login?username={u}&password={p}
```
```ts
interface LoginResponse { success: boolean; data: WPUser }
interface WPUser {            // fields the site reads; the rest is stored verbatim in userData
  id: number; username: string; email?: string; first_name?: string; last_name?: string;
  billing?: { first_name?: string; email?: string; phone?: string; country?: string };
}
```
On `success`:
```ts
dispatch(setRUserID(data.id)); dispatch(setRUserName(data.username));
dispatch(setRUserData(data));  dispatch(setRIsLogin(1));
fetchCart(data.id);            // POST /cart, see 6.2
setTimeout(() => location.reload(), 2000);
```
On failure it shows "Oops!! Invalid Username or Password". The username field strips everything except `[A-Za-z0-9]`, so email login is impossible from this UI.

**Session token: none.** Every later "authenticated" call just includes `user_id` taken from `JSON.parse(localStorage["persist:user"]).userID`. There is no expiry and no server-side session check on the React side.

### 5.3 Forgot password: `POST /lmscourses/v2/forgot-password`
```
POST {host}/wp-json/lmscourses/v2/forgot-password?email={email}      (no body)
-> { message: string }   // always shown as a success alert
```
The email link brings the user to `/reset-password?user_id={id}&reset_key={key}`.

### 5.4 Reset password: `POST /lmscourses/v2/change-password`
```
POST {host}/wp-json/lmscourses/v2/change-password?newPassword={p}&confirmPassword={p}&user_id={id}&reset_key={key}
Headers: Content-Type: application/json   (no body)
-> { message: "Password updated successfully" | string }
```
Client rule: 8 to 72 characters, and both values must match.

### 5.5 Other `user/v2` routes on the server (not used by the site): `orders` (GET) and `user-profile-edit` (GET).

---

## 6. Cart (WooCommerce Store API proxied by `lmscourses/v2`)

Common to every cart call: `POST`, `body: FormData`, `headers: {}` (the browser sets the multipart boundary). The response envelope, as read by the client:

```ts
interface CartEnvelope {
  response: { code: number };   // 200/201 = ok, 400 = error (body.message), 409 = cart gone (remove)
  body: WooStoreCart;           // Woo Store API /cart shape
  cookies: unknown[];           // new Woo session cookies; always store them and send them back
}
interface WooStoreCart {
  items: { id: number; key: string; name: string; images: { thumbnail: string }[]; totals: { line_total: string } }[];
  coupons: { code: string; totals: { total_discount: string } }[];
  totals: { total_items: string; total_price: string; total_discount: string };  // minor units
}
```

### 6.1 Add item: `POST /lmscourses/v2/cart-add-item`
| field | type | example | source |
|---|---|---|---|
| `id` | string/number | `"4094"` | the course's **`product_id`** (Woo product, not the course ID). Falls back to `2465` if empty |
| `quantity` | `1` | `1` | |
| `user_id` | number | `123` | `persist:user.userID` |
| `cookies` | JSON string | `"[]"` | `JSON.stringify(cart.cartCookies)` |

On 200/201: `dispatch(ADD_CART_DATA, body)`, `dispatch(setRCartCookies(cookies))`, then `syncCart()` (6.4), then navigate to `${prefix}/cart` (the webinar landing page goes to `/checkout` instead). On 400: navigate to `/cart` anyway (this usually means the item is already in the cart). Adding requires `isLogin`; if the user is not logged in, the login/signup modal opens.

### 6.2 Get cart: `POST /lmscourses/v2/cart`
Fields: `user_id`. It retries every 2 s until `user_id` is truthy.
```ts
interface GetCartResponse { cartInformation: { user_cart_json_info: string }[] }
```
The client writes `cartInformation[0].user_cart_json_info` **verbatim into `localStorage["persist:cart"]`**. The server stores the whole redux-persist cart blob for the user, including `cartCookies`, which is how the cart and Woo session follow the user between devices. It reloads the page if asked.

### 6.3 Remove item: `POST /lmscourses/v2/cart-remove-item`
Fields: `key` (`cartItems[i].keyID`, the Woo item key) and `cookies` (JSON). 200/201 means update the cart and cookies. 409 means clear the cart (`ADD_CART_DATA` with `null`, cookies `[]`). Anything else means store any returned cookies. Then `syncCart()`.

### 6.4 Sync cart blob: `POST /lmscourses/v2/cart-update-item`
Fields: `user_id` and `cartInfo` (= `localStorage["persist:cart"]` string, read **after a hard-coded 10 s delay** so redux-persist has flushed). The response is ignored. This is not a quantity update; it only stores the client cart blob on the server.

### 6.5 Coupons
```
POST /lmscourses/v2/cart-add-coupon     FormData { code: string; cookies: JSON }
POST /lmscourses/v2/cart-remove-coupon  FormData { code: string; cookies: JSON }
```
200/201 means update the cart and cookies (and `syncCart()` after add). 400 on add shows `body.message`. The cart page shows `-total_discount/100` and `total_price/100`. The server also has `get-coupons` (POST), which the site does not use.

Note: there is no `cart-update-item` quantity call. Each course has quantity 1.

---

## 7. Checkout and payment

### 7.1 Create order and payment session: `POST /lmscourses/v2/checkout` (CA) or `/checkout-razorpay` (IN)
The endpoint is chosen by `localStorage.country === "IN"`. The body is FormData, and **every object field is JSON-stringified**:

```ts
interface CheckoutForm {
  billing_address: string; // JSON.stringify({ first_name, last_name, company, address_1, address_2,
                           //   city, state, postcode, country, phone, email })
  customer_id: number;     // userID
  customer: string;        // JSON.stringify(userData)  (the full login user object)
  customer_note: "";
  payment_method: "razorpay";   // hard-coded, even for the Stripe/CA flow
  payment_data: string;    // JSON.stringify([
                           //   {key:"razorpay_source",value:""},{key:"billing_email",value:email},
                           //   {key:"billing_first_name",value:fullName},{key:"billing_last_name",value:" "},
                           //   {key:"paymentMethod",value:"razorpay"},{key:"paymentRequestType",value:"card"},
                           //   {key:"wc-stripe-new-payment-method",value:true}])
  cartItems: string;       // JSON.stringify(cart.cartItems)
  create_account: false;
  cookies: string;         // JSON.stringify(cart.cartCookies)
  domain: string;          // window.location.hostname, e.g. "qacademy.ca" (the server presumably builds the Stripe return URLs from this)
}
```
The original checkout form collected only **Full name, Email and Mobile** (prefilled from `userData.billing`) and sent placeholder strings for the other address fields. The rebuilt cart now collects a real street address, city, state/province and postal/ZIP code because WooCommerce rejects placeholder values.

Response, as read by the client:
```ts
interface CheckoutResponse {
  body: { order_id: number | string; [k: string]: unknown };   // stored as cart.lastOrder = {payload: body}
  session?: { id: string; url: string; [k: string]: unknown };  // Stripe Checkout Session (CA)
  paymentResponse?: { short_url: string };                      // Razorpay payment link (IN)
}
```
If `body.order_id !== ""`, the client sets `lastOrder={payload: body}`, `cartCookies=[]` and `lastPayment={payload: session}`, then redirects:
- CA: `window.location.href = res.session.url` (Stripe-hosted checkout)
- IN: `window.location.href = res.paymentResponse.short_url`

### 7.2 Stripe return pages
Routes (no `/` prefix in the route table, so they resolve relative to the root): **`/checkout-success`** and **`/checkout-failed`**. Both read `?session_id=` (Stripe's `{CHECKOUT_SESSION_ID}`). The server sets the exact success and cancel URLs. They are not in the client code; they are inferred from these routes.

`/checkout-success?session_id=cs_...` (chunk 173):
1. If `isLogin==0`, go to `/login`.
2. If `session_id` and `lastOrder.order_id` are both present:
   - `POST {host}/wp-json/lmscourses/v2/get-checkout-session`, FormData `{ sessionID }`, returns `{ body: StripeCheckoutSession }`
   - `POST {host}/wp-json/lmscourses/v2/payment`, FormData `{ order_id, payment_token: session_id, data: JSON.stringify(body) }` (marks the Woo order paid and enrols the user)
   - Clear `lastOrder`, `lastPayment`, the cart (`REMOVE_CART_DATA`) and `cartCookies`, then go to `/success_message`.
3. Otherwise, go straight to `/success_message`.

**Bug to note:** the client code reads `lastOrder.order_id`, but the reducer stores `lastOrder = {payload: body}`, so `order_id` sits at `lastOrder.payload.order_id`. As written, step 2 may never run, and order completion must then depend on a server-side Stripe webhook. **Confirm with the backend team** whether `/payment` is required or a webhook already handles fulfilment.

`/checkout-failed?session_id=…` (chunk 325): same as above, but it posts `sessionId` (lower-case d, a probable bug) to the hard-coded `https://learn.qacademy.tech/.../get-checkout-session`, then calls `/payment` and goes to `/failed_message`. It does not clear the cart.

`/success_message`: "Thank You! You are successfully enrolled" with a **Go to Dashboard** button that runs the bypass login (section 8).
`/failed_message`: "Oops! Payment Failed" with a Back button (`navigate(-4)`).

### 7.3 Server-only routes that exist but the site does not use
`create-checkout-session`, `get-payment-intent-stripe`, `checkout-app` and `complete-payment-app` (all POST). The app routes are worth asking about: a clean Payment-Intent flow could replace the hosted-session redirect if wanted.

### 7.4 Stripe publishable key
`loadStripe("pk_test_51IY…")` is hard-coded in `main.ab34a4e7.js` (the init just before `createRoot`). It is a **test-mode** publishable key, used only to mount `<Elements>`. No card element is rendered. The real session is created server-side, so the server's Stripe secret decides live or test mode. The rebuild should read the key from `VITE_STRIPE_PUBLISHABLE_KEY` / `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, or drop it if it keeps the hosted-checkout redirect. **No secret key (`sk_`/`rk_`/`whsec_`) and no Razorpay key appears in the bundle or chunks.**

### 7.5 Webinar / landing-page payment (legacy, server routes now missing)
Module 8943, used by the ₹99 webinar landing pages (`/data-and-analytics`, `/cloud-computing`, `/data-science-course`):
```
GET  {host}/wp-json/landing-page-registration/v2/registration/email/{email}/email-2/
     -> { status: 200, entry: { entry_id, meta_data: { "text-1": { value: "Paid" | ... } } } } | { data: { status: 404 } }
POST {host}/wp-json/landing-page-registration/v2/registration      JSON {"name-1","email-2","phone-1","text-3": productName}
     -> { status: 200, data: forminatorEntryId }
POST {host}/wp-json/payment/v2/landing-page?ooo=99909               JSON {
       billing_address: '{"city":"City","country":"Country","address_1":"Address 1","postcode":"123456","state":"State","phone":"<n>","first_name":"<name>","last_name":""}',
       customer: '{"first_name":"<name>","last_name":"","email":"<email>"}',
       domain: "qacademy.tech", forminatorFormId, line_items: [{ name, image, id: product_id, price: sale_price, quantity: 1 }] }
     -> { session: { url } }   then redirect
/wabinar-checkout-success?session_id=…  -> get-checkout-session (sessionID), then
GET  .../registration/email/{payment_intent}/text-2/  then  PUT .../registration/{entry_id}  JSON {"text-1":"Paid"}
```
**Verified:** the `landing-page-registration/v2` and `payment/v2` namespaces return `404 rest_no_route` on **both** hosts. This flow is dead. Do not port it.

---

## 8. LMS hand-off ("Go to Dashboard") via `bypasslogin`

```ts
const r = (Math.random() + 1).toString(36).substring(7);   // ~5 char junk
const host = country === "IN" ? IN_HOST : CA_HOST;
window.location.href = `${host}/wp-json/user/v2/bypasslogin?r${r.repeat(7)}&user_id=${userID}&p=${r.repeat(7)}`;
```
- This is a **top-level navigation** (GET), not a fetch. Note the first param has no `=`: it is literally `?r<junk>`. Only `user_id` is meaningful, and `p` is a random string, not a password or HMAC.
- The server sets the WordPress auth cookies on the LMS host and (presumably) redirects to the Tutor LMS dashboard. The exact redirect target was not observed, because calling it would log in as a real user.
- It is used from the header/account menu, `/success_message`, and the course page when the user already owns the course ("Go to Dashboard").

---

## 9. Forms

### 9.1 Home / footer "Get in Touch" (shown when region is not IN): `POST /contactus/v2/users`
Host: region. Body: **FormData**, no headers.

| key | value | required (client) |
|---|---|---|
| `name` | full name | yes |
| `email` | email (`/\S+@\S+\.\S+/`) | yes |
| `phone` | free text | yes |
| `country` | country name from a `<select>`, e.g. `"Canada"` | yes |
| `program` | one of `Computer Fundamentals`, `Microsoft Program`, `Sales Training`, `Customer Service Program`, `Quickbooks`, `Finance` | yes |
| `message` | text or `""` | no |
| `recipient` | hard-coded `"renz.pangco@msmunify.com"` | sent by client |

Success: `res.status === 200 || res.success`, which shows "Thank you for your inquiry!" for 5 s. On failure or an exception, it **falls back to a `mailto:` link** to the same recipient with a prefilled subject and body. Whether the server honours `recipient` is unknown, so it should not be trusted as a routing control. An older helper in the API module (`Zr`) posts only `name,email,phone,message` and is unused.

### 9.2 For-Corporate "Partner with us": `POST /contact-bussiness/v2/users`
Host: region. `Content-Type: application/json`.
```json
{ "name-1": "Name", "text-1": "Company Name", "email-1": "email", "address-1": "City", "phone-1": "919876543210", "textarea-1": "Query" }
```
All fields are required. The phone comes from `react-phone-input-2` (digits with country code, default `in`; if it starts with `91` it must be 12 digits). Success is `status === 200`.

### 9.3 Careers (Forminator via custom plugin)
Helpers: `D()` returns the base URL without a trailing slash. `B(res)` parses JSON (or `{message: text}`) and throws on `!res.ok`. The **application form ID depends on the host**:
```ts
const applicationFormId = (base) => base === IN_HOST ? 8144 : base === CA_HOST ? 10998 : throw;
```

**List jobs:** `GET {host}/wp-json/custom-forminator/v1/view-form/8143` (no auth)
- **Verified** on IN: `{ success: true, form_id: 8143, page: 1, per_page: 50, data: { entry_id: number; id: "8143"; "text-1": title; "textarea-1": HTML description; "date-1": "YYYY-MM-DD" /* expiry */ }[] }`.
- **Verified** on CA: `404 {"code":"form_not_allowed","message":"Form ID is not enabled in API settings."}`.
- **Client mismatch:** the careers page expects `status === 200 && Array.isArray(res.entries)`, but the API returns `success` and `data`. So the page **always shows its hard-coded fallback roles** (array `H` in the bundle: Toronto, Vancouver and Calgary roles posted 2026-11-19). The rebuild should read `res.data` and map `text-1` to title, `textarea-1` to description and `date-1` to expiry, or keep the roles static.

**Apply:** `POST {host}/wp-json/custom-forminator/v1/submit-form/{8144|10998}`, body **FormData**:

| key | value |
|---|---|
| `textarea-1` | job title applied for |
| `name-1` | applicant name |
| `email-1` | email |
| `phone-1` | `"${countryCode} ${phone}"`, where countryCode is `+1`, `+91`, `+44` or `+971` |
| `date-1` | today, local date `YYYY-MM-DD` |
| `upload-1` | the resume `File` (`f.append("upload-1", file, file.name)`) |

Client file rules: extension `pdf`, `doc` or `docx`; size greater than 0 and at most 5 MB (5 242 880 bytes). Success is accepted if `status` is `200` or `"success"`, `success === true`, or `message` matches `/application.*submitted successfully/i`. Otherwise it shows `message`, `error` or `data.message`.

**Admin pages (hidden, footer link visible only to username `gauravhajela`):** `/add-job` does `POST submit-form/8143` with JSON `{"text-1": title, "textarea-1": html, "date-1": expiry}`. `/view-job-application` does `GET view-form/{8144|10998}` with `credentials:"include"`. Entries carry `upload-1.value` as a **base64 data URL** of the resume, which shows the server stores the upload as base64 in the entry. **Do not port these admin pages to the public site.**

---

## 10. Labs (Nuvepro): low priority, from code

All are `POST {host}/wp-json/nuvepro/v2/...` with `Content-Type: application/x-www-form-urlencoded`:
- `create-user` `{userName: email, firstName, lastName}`; `MessageCode` `"1004"` means proceed
- `subscriptions` `{planId, userName, companyId, teamId}` returns `{subscriptionIds: string[], MessageCode}`; `"1014"` means add to team first
- `addUserIntoTeams` `{userName, companyId, teamIds}`; `"1000"` means ok, then retry subscribe
- `subscriptions/launch` `{subscriptionId}` returns `{userAccess: JSON string}`; take the entry with `description` in `["Web desktop.","Web Desktop."]`, and its `.value` is the launch URL

`planID`, `companyID` and `teamID` come from the persisted `lab` slice. The `/labs` page reads `userData.email/first_name/last_name`.

---

## 11. Site routes that touch the API

`/login`, `/signup`, `/cart`, `/checkout`, `/checkout-success`, `/checkout-failed`, `/success_message`, `/failed_message`, `/course/:slug/:id?`, `/courses`, `/blog`, `/blog/:id` (id = slug), `/careers`, `/for-corporate`, `/labs`, `/reset-password?user_id&reset_key`, `/delete-account`, `/wabinar-checkout-success` (legacy), `/add-job` and `/view-job-application` (admin). The India versions are prefixed with `/in`.

---

## 12. Reference client (TypeScript) for the rebuild

```ts
const HOSTS = { CA: "https://learn.qacademy.tech", IN: "https://learnqacdstg.wpenginepowered.com" } as const;
type Region = keyof typeof HOSTS;
const api = (r: Region, path: string) => `${HOSTS[r]}/wp-json/${path}`;
const fd = (o: Record<string, string | number | boolean | Blob>) => {
  const f = new FormData(); for (const [k, v] of Object.entries(o)) f.append(k, v instanceof Blob ? v : String(v)); return f;
};

export const lms = {
  courses: (r: Region, q = { id: 0, course_category: 0, course_tag: 0 }) =>
    fetch(api(r, `lmscourses/v2/courses?${new URLSearchParams(q as any)}`)).then(x => x.json() as Promise<LmsCourse[]>),
  courseBySlug: (r: Region, slug: string) =>
    fetch(api(r, `lmscourses/v2/courses-by-slug?course_name=${encodeURIComponent(slug)}`)).then(x => x.json() as Promise<LmsCourse[]>)
      .then(list => list.filter(c => /^(free|paid)$/i.test(c.course_price_type))[0]),
  blogs: () => fetch(api("IN", "lmscourses/v2/view-blog?ss=ss")).then(x => x.json()),
  blog: (slug: string) => fetch(api("IN", `lmscourses/v2/view-blog-details?id=${encodeURIComponent(slug)}`)).then(x => x.json()),

  login: (r: Region, username: string, password: string) =>
    fetch(api(r, `user/v2/login?${new URLSearchParams({ username, password })}`)).then(x => x.json() as Promise<LoginResponse>),
  signup: (r: Region, p: { username: string; password: string; email: string; display_name: string }) =>
    fetch(api(r, `user/v2/signup?${new URLSearchParams(p)}`)).then(x => x.json()),

  cart:        (r: Region, user_id: number) => post(r, "lmscourses/v2/cart", { user_id }),
  addItem:     (r: Region, user_id: number, product_id: string, cookies: unknown[]) =>
                 post(r, "lmscourses/v2/cart-add-item", { id: product_id, quantity: 1, user_id, cookies: JSON.stringify(cookies) }),
  removeItem:  (r: Region, key: string, cookies: unknown[]) => post(r, "lmscourses/v2/cart-remove-item", { key, cookies: JSON.stringify(cookies) }),
  addCoupon:   (r: Region, code: string, cookies: unknown[]) => post(r, "lmscourses/v2/cart-add-coupon", { code, cookies: JSON.stringify(cookies) }),
  removeCoupon:(r: Region, code: string, cookies: unknown[]) => post(r, "lmscourses/v2/cart-remove-coupon", { code, cookies: JSON.stringify(cookies) }),
  checkout:    (r: Region, f: CheckoutForm) => post(r, r === "IN" ? "lmscourses/v2/checkout-razorpay" : "lmscourses/v2/checkout", f as any),
  getSession:  (r: Region, sessionID: string) => post(r, "lmscourses/v2/get-checkout-session", { sessionID }),
  payment:     (r: Region, order_id: string | number, session_id: string, data: unknown) =>
                 post(r, "lmscourses/v2/payment", { order_id, payment_token: session_id, data: JSON.stringify(data) }),
  contact:     (r: Region, v: { name: string; email: string; phone: string; country: string; program: string; message?: string }) =>
                 post(r, "contactus/v2/users", { ...v, message: v.message ?? "" }),
  lmsDashboardUrl: (r: Region, user_id: number) => `${HOSTS[r]}/wp-json/user/v2/bypasslogin?r${Math.random().toString(36).slice(2)}&user_id=${user_id}&p=${Math.random().toString(36).slice(2)}`,
};
const post = (r: Region, path: string, body: Record<string, any>) =>
  fetch(api(r, path), { method: "POST", body: fd(body) }).then(x => x.json());
```

---

## 13. Security and behaviour notes for the backend owner (report; do not work around these)

1. **`bypasslogin` takes only `user_id`.** Anyone can open `…/user/v2/bypasslogin?user_id=<n>` and be logged in to the LMS as that user. This is critical and should be replaced with a signed, short-lived token (for example, have the login response return an HMAC'd one-time token).
2. **Credentials travel in GET query strings** (`login`, `signup`, `change-password`, `forgot-password`). They end up in Cloudflare, WP Engine and browser history logs. These should move to POST bodies.
3. **No server-side session.** Cart, enrolled-courses, free enrolment and checkout all trust a client-supplied `user_id` or `customer_id`.
4. **Hard-coded `pk_test_` key** in the production bundle. If CA checkout is really meant to be live, confirm which Stripe mode the WP server uses.
5. The original checkout client sent `payment_method:"razorpay"` for Stripe and placeholder billing fields. The rebuilt client now sends the selected gateway and asks for a real billing address.
6. Return-page bugs: `lastOrder.order_id` vs `lastOrder.payload.order_id`, `sessionId` vs `sessionID`, and a hard-coded CA host on the failed page.
7. The careers list parser expects `entries`, but the API returns `data`. CA form 8143 is not enabled in the plugin's API settings.
8. `/courses` returns 2 to 4 MB of JSON. Cache it on the server or at build time (ISR) and serve trimmed fields.
9. The contact form sends a hard-coded `recipient` email from the client, and the server should not route mail by that field.

## 14. Not determined (needs backend access or a sandbox account)

- The exact `cookies` array format inside `cartCookies` (it comes only from POST responses).
- The full `login` `data` object (only the fields listed above are confirmed by code use).
- The Stripe `success_url` and `cancel_url` the server builds from `domain` (inferred to be `https://{domain}/checkout-success?session_id={CHECKOUT_SESSION_ID}` and `/checkout-failed?...`).
- Whether `/payment` or a Stripe webhook does the fulfilment. Section 7.2 explains why the client step may never run.
- The final redirect target of `bypasslogin`.
- Whether `contactus/v2/users` uses `country`, `program` and `recipient` (the server accepts POST with no declared args), and its success response shape.
- Response shapes of `forgot-password`, `change-password`, `cart-update-item`, the Razorpay response, and the nuvepro calls, beyond the fields listed above.
