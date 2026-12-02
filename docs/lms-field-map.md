# Course fields: LMS vs website (for Prabhat and Goutam)

Checked 2 Dec 2026 against https://learn.qacademy.tech/wp-json/lmscourses/v2/courses (196 published courses).

## How the website reads courses today

- **Source:** the site calls `/api/catalog` on Vercel. That function reads the LMS feed above, cleans it, and caches it for about 15 minutes.
- **New courses:** a course published (not draft) in the LMS appears on the website on its own, within about 15 minutes. No code change is needed.
- **Fallback copy:** a bundled copy (`src/data/generated/`) is used only if the LMS cannot be reached.
- **Duplicates:** 196 LMS courses show as 180 on the site. The 16 extra are duplicates with the same name, for example "Statistics for Decision Making" and "Statistics for Decision Making – Self Paced". The site shows one page per name.
  - **Decision needed:** should self-paced and instructor-led versions be separate pages? Or should they be one page with a choice of format?

## Fields that already come from the LMS

| Website field | LMS field |
|---|---|
| Course name, URL | `post_title`, `post_name` |
| About, highlights | `post_content` (paragraphs and bullets) |
| Level | `course_level` |
| Hours | `course_duration` |
| Price | `sale_price`, `regular_price`, `price` (WooCommerce product) |
| Self-paced or instructor-led | category "Self Paced" or "Self Paced" in the title |
| Who it is for | `course_target_audience` |
| Prerequisites | `course_requirements` |
| Benefits | `course_benefits` |
| Curriculum | `topics` |
| Collections | `category_names` |
| Add to cart | `product_id` (WooCommerce) |

## Fields that exist only on the website (need custom fields in Tutor LMS)

These are kept in files in the website code today. Each one needs a custom field in the LMS. Once a field is in the LMS API, the site will read it from there, and the file can be deleted.

| Website field | Where it lives now | Suggested LMS custom field |
|---|---|---|
| Subject (IT, Data, Cloud, Finance and so on) | `src/data/catalog.json` (Brochure V2), plus title rules | `qa_subject` (or use LMS categories consistently) |
| Learning objective | `src/data/course-content.json` → `objective` | `qa_objective` (text) |
| Skills you will learn | `course-content.json` → `skills` | `qa_skills` (list) |
| Roles this course supports | `course-content.json` → `roles` | `qa_roles` (list) |
| Industry exam and exam code | `src/data/exams.ts` | `qa_exam_name`, `qa_exam_code`, `qa_exam_fee_included` (yes/no) |
| CIRO course and CIRO level | `shared/ciro-levels.json`, `src/data/ciro.ts` | `qa_ciro` (yes/no), `qa_ciro_level` |
| Next start date | not stored anywhere; the page says "rolling intakes" | `qa_next_start` (date) |
| Duration in weeks | not stored | `qa_weeks` (number) |
| Class schedule | not stored | `qa_schedule` (text, Pacific Time) |
| Delivery format | worked out from category or title | `qa_format` (self-paced / live online) |
| Card image | `public/media/` | featured image (already in the feed as `images`; needs a usable image on every course) |

## Payments

- **How the site's cart pays:** it does not hold its own Stripe account. The cart calls the LMS (`lmscourses/v2/checkout` and `checkout-razorpay`). The LMS creates the WooCommerce order, then a Stripe Checkout session or a Razorpay link. After payment, WooCommerce and Tutor LMS send the login details.
- **Effect of the broken Stripe connection:** the broken Canadian Stripe connection in WooCommerce ("This type of card is not available for this order") breaks the website checkout too. Stripe needs to be reconnected through WooCommerce > Settings > Payments > Stripe. Nothing changes on Vercel.
