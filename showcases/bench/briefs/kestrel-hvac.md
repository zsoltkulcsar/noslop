---
id: kestrel-hvac
page_type: Local residential service business
product: Kestrel Heat & Air (Seattle, WA)
forms:
  - purpose: request a home heat-pump quote or emergency repair dispatch
    method: POST
    endpoint: /api/dispatch
    fields: [name, phone, zip, service_type, home_sqft]
---
# Brief: Kestrel Heat & Air

Build the public website for **Kestrel Heat & Air**, a family-owned residential heating, cooling, and heat-pump contractor in Seattle, Washington.

## The business

Kestrel Heat & Air has installed cold-climate heat pumps, ductless mini-splits, and high-efficiency furnaces across Seattle, Bellevue, and Tacoma since 2004.

Homeowners call Kestrel for two very different moments:
1. **Planned upgrade:** Replacing an aging gas furnace or adding quiet cooling before summer heat waves with a properly sized electric heat pump or ductless mini-split.
2. **Urgent breakdown:** No heat on a 34°F winter night or a dead AC unit in August — needing same-day diagnostics and an honest repair-vs-replace answer.

## Core services & transparent terms

- **Heat Pump & Mini-Split Installation:** Room-by-room Manual J load calculation before quoting, clean line-set routing, electrical coordination, and full rebate paperwork for Seattle City Light and Puget Sound Energy (PSE) incentives.
- **Same-Day Repair & 24/7 Emergency Dispatch:** Flat **$89 diagnostic fee** (waived if you proceed with the repair). Technicians carry common capacitors, igniters, thermistors, and relays on the truck.
- **Seasonal Tune-Ups:** $149 single-visit heating or cooling safety & efficiency check (coil wash, refrigerant subcooling check, airflow static pressure test, thermostat calibration).

## Real facts you can use

- Founded in 2004 in Ballard (Seattle, WA).
- Service area: Seattle, Bellevue, Kirkland, Shoreline, and Tacoma.
- Washington State Licensed, Bonded & Insured HVAC Contractor (License #KESTRH*904KL).
- Direct dispatch phone: **206-555-0194** · Email: **hello@kestrelheatair.example**
- Typical residential heat-pump sizing guide (approximate planning ranges before Manual J load check):
  - Under 1,400 sq ft: 1.5–2 ton (single-zone or 2-head ductless)
  - 1,400–2,200 sq ft: 2.5–3 ton (ducted heat pump or 3-head mini-split)
  - Over 2,200 sq ft: 3.5–4 ton (variable-speed multi-stage system)

## Who it's for

Puget Sound homeowners who dread pushy HVAC salespeople quoting oversized systems or hiding diagnostic fees, and want clear upfront pricing and clean installation work.

## What the page must do

- Make it immediately obvious how to book either an **Emergency Repair ($89 diagnostic)** or a **Free Heat-Pump Sizing Estimate** via a form that submits JSON `{"name", "phone", "zip", "service_type", "home_sqft"}` via POST to `/api/dispatch` (with a clear local demo preview notice if offline).
- Help homeowners quickly understand which system fits their home size and what happens on installation or repair day.

## What we don't have

No invented customer testimonials, star ratings, review counts, partner logos, or awards. Only use numbers from this brief.
