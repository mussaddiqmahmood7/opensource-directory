# TiloBox Inclusion Criteria: The Pure Web Application Standard

> **MANDATE FOR ALL AGENTS**: TiloBox is exclusively a directory of **pure open-source websites, turnkey web applications, and web-based SaaS/business platforms**.
> Any candidate that is a library, CLI, desktop app, devops infrastructure, or widget MUST BE REJECTED.

---

## 1. The 4-Step Qualification Test ("The Browser Test & Target Audience")

Every single project submitted to TiloBox MUST pass all 4 checks:

1. **Target Audience (Less Technical Persons)**: Is this software useful for a less technical person, business owner, or non-developer end-user (e.g., a doctor, a barber, a taxi dispatcher, a restaurant owner)? If it is a tool strictly for software engineers (like an API gateway, a code library, or a CLI tool), REJECT IT.
2. **Interactive Web Interface**: Does the software provide a graphical user interface accessible through a web browser?
3. **Turnkey & Standalone**: Is it a deployable web application, website template, or complete software system ready for end users or business owners? (NOT a code package imported via `import`/`require`, not a CLI command, not an embeddable widget snippet).
4. **Controlled Category Fit**: Does it fit squarely into one of the 13 defined categories without ambiguous or loose keyword matching?

---

## 2. Hard Disqualifications (Zero-Tolerance List)

If a candidate matches ANY of the following, it is **IMMEDIATELY DISQUALIFIED**:

| Disqualified Class | What It Is | Real Examples to REJECT |
| :--- | :--- | :--- |
| **Libraries & SDKs** | Code packages installed via npm, pip, composer, cargo to be called by other code. | `jsQR`, `deck.gl`, `stripe-node`, `dinero.js`, `Redisson`, `simple-salesforce`, `Formily`, `Invoicing Rails Engine`. |
| **DevOps & Cloud Plumbing** | Infrastructure, service meshes, reverse proxies, schedulers, API gateways, firewalls. | `Aeraki Mesh`, `Istio`, `Consul`, `Airflow`, `Gorush`, `Rundeck`, `Kestra`, `OPNsense`, `XCP-ng`, `Tyk`, `Timefold Solver`. |
| **CLI & Terminal Tools** | Programs run from a command-line prompt without an end-user web dashboard. | `SQLFluff`, `Taskell`, `snscrape`, `tbls`, `pack-cli`, `jnv`, `Paisa`, `Chisel`. |
| **Desktop-Only GUI Apps** | Native desktop applications (WPF, JavaFX, GTK, Qt, macOS window utilities). | `.NET POS Desktop`, `JavaFX Point of Sales`, `Kanri`, `Scribus`, `Rectangle`, `Magit`. |
| **Static Site Compilers** | CLI toolchains that compile Markdown files into static HTML at build time. | `Hugo`, `Hexo`, `MkDocs`, `Material for MkDocs`, `VuePress`, `Docusaurus`, `Docsify`, `Fumadocs`. |
| **Widgets & Embed Snippets** | Small UI widgets, popup calendars, or pluggable sub-packages requiring a parent host. | `Appointment Picker JS`, `DaySchedule Widget`, `django-appointment`. |
| **AI Model Weights & Local QA** | CLI AI model runners, fine-tuning scripts, local doc-QA bots without public web apps. | `llamafile`, `LLaMA-Factory`, `PrivateGPT`, `FastGPT`, `Langchain-Chatchat`, `AnythingLLM`. |
| **Crypto & Trading Bots** | Trading bots, crypto portfolio trackers, and hardware wallet managers. | `Freqtrade`, `Trezor Suite`, `Rotki`, `Wasabi Wallet`. |

---

## 3. The 13 Controlled Categories & Exact Boundaries

Candidates must match one of these 13 categories based on the **primary end-user business function**:

1. **`taxi-logistics`** (Taxi & Fleet Websites)
   - *Allowed*: Turnkey taxi dispatch web portals, online cab booking systems, fleet vehicle tracking web dashboards (`Traccar Web`).
   - *Rejected*: Raw routing algorithms/solvers (`VROOM`), push notification servers (`Gorush`), generic map engines.

2. **`healthcare-medical`** (Hospital & Healthcare)
   - *Allowed*: Hospital information systems (HIS), outpatient clinic booking portals, medical EHR/EMR web apps, patient portals (`OpenEMR`, `Bahmni`, `Carlos EMR`).
   - *Rejected*: DICOM PACS servers without web portals, health data SDKs, pharmacy retail POS without clinical context.

3. **`salon-barber-booking`** (Barbers & Salons)
   - *Allowed*: Barbershop online booking websites, beauty salon appointment portals, client scheduling web platforms (`Barbershop Portal`, `GoBarber`, `Cal.diy`, `AppointmentScheduler`).
   - *Rejected*: Standalone JS date-picker components (`appointment-picker-js`), generic devops schedulers (`Airflow`, `Rundeck`).

4. **`education-schools`** (Schools & Education)
   - *Allowed*: School management systems (SIS), university administration portals, academic course learning portals (`Moodle`, `Canvas LMS`, `Open edX`, `Gibbon`, `openSIS`, `RosarioSIS`, `UniTime`).
   - *Rejected*: Educational circuit simulators (`Logisim`), local AI training codebases (`nanochat`), generic PDF viewers.

5. **`restaurants-food`** (Restaurants & Food)
   - *Allowed*: Turnkey restaurant online ordering systems, table reservation engines, digital food menus, dining POS web apps (`TastyIgniter`, `Table Reservation Engine`, `Enatega Multivendor`, `Floreant POS`).
   - *Rejected*: Window managers or text editors matching the word "menu" (`Rectangle`, `Magit`), recipe parsers.

6. **`hotels-hospitality`** (Hotels & Hospitality)
   - *Allowed*: Hotel reservation engines, vacation rental booking systems, bed & breakfast property management systems (`QloApps`, `HotelDruid`, `Tornado Hotel PMS`, `React Hotel Booking`).
   - *Rejected*: General calendar libraries, server monitoring tools.

7. **`gyms-fitness`** (Gyms & Fitness)
   - *Allowed*: Gym club websites, membership subscription portals with QR check-in, interactive workout web planners (`FitnessZone`, `GymWebsite Studio`, `wger`, `Workout.cool`, `openScale`).
   - *Rejected*: Hardware fitness tracker firmware, mobile-only apps without web access.

8. **`ecommerce-storefronts`** (E-Commerce & Retail)
   - *Allowed*: Turnkey online storefronts, multi-vendor marketplace templates, retail point of sale (POS) web apps (`PrestaShop`, `OpenCart`, `Medusa`, `Saleor`, `Vendure`, `Solidus`, `Spree`, `Bagisto`).
   - *Rejected*: Payment gateway SDKs (`stripe-node`), currency calculation libraries (`dinero.js`), desktop cash registers (`.NET POS Desktop`).

9. **`portfolios-personal`** (Portfolios & Resumes)
   - *Allowed*: Open-source developer portfolio templates (Next.js, Astro, Tailwind), personal link-in-bio websites, resume websites (`LinkStack`, `LittleLink`).
   - *Rejected*: Crypto investment portfolio trackers (`Freqtrade`, `Rotki`), financial asset management tools.

10. **`landing-pages`** (Landing Pages & Startups)
    - *Allowed*: Turnkey SaaS landing page templates, startup marketing websites, visual in-browser website builders (`GrapesJS`, `Puck Visual Editor`, `Typebot`).
    - *Rejected*: Backend landing page redirect proxies, marketing analytics libraries.

11. **`jobboards-realestate`** (Job Boards & Real Estate)
    - *Allowed*: Turnkey job board websites, branded career portals, applicant tracking systems (ATS), real estate agency portals (`MicroRealEstate`, `Open Real Estate`, `OpenCATS`, `Bordful`, `GitJobs`).
    - *Rejected*: Resume parsing Python libraries without a web frontend.

12. **`business-saas`** (Business Web SaaS)
    - *Allowed*: Turnkey web-based business SaaS: ERP, CRM, invoicing, customer support helpdesks, team Kanban/project management, self-hosted web analytics (`Odoo`, `ERPNext`, `Dolibarr`, `SuiteCRM`, `Chatwoot`, `Twenty`, `InvoicePlane`, `Plane`).
    - *Rejected*: Internal developer frameworks (`Refine`, `OpenBlocks`), billing metering engines (`Togai`, `Meteroid`, `Lago`), service meshes (`Aeraki Mesh`), API gateway proxies (`Tyk`).

13. **`content-publishing`** (Content & Publishing)
    - *Allowed*: Turnkey blogging platforms, content management systems (CMS) with web admin panels, interactive wiki websites, knowledge base portals (`Ghost`, `Strapi`, `WordPress`, `BookStack`, `Wagtail`, `Wiki.js`, `Directus`, `Payload`).
    - *Rejected*: CLI static site generator compilers (`Hugo`, `MkDocs`, `Sphinx`, `Docusaurus`), API documentation generators (`Swagger UI`, `Scalar`, `Redoc`), VS Code extensions (`Dendron`).

---

## 4. Anti-Hallucination & Naive Matching Rules

- **Never match substrings without word boundaries**: Do NOT classify "enterprise" as ERP, "dispatch" as Taxi, or "scheduling" as Barber.
- **Always verify the repository**: Check the README and live demo. Confirm that a web dashboard exists and can be accessed via `http://localhost:<port>` or a web URL.
