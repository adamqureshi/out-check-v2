# OUT CHECK Implementation Notes for Dev

## 1. Replace Tesla pop-up with same-tab redirect

Do not use `window.open()` on mobile.

Use:

```js
window.location.href = "/api/auth/tesla/start?next=buy";
```

or:

```js
window.location.href = "/api/auth/tesla/start?next=access_reports";
```

The callback should return the user to the correct step.

## 2. Add two entry points

Homepage should show:

```text
Get OUT CHECK Report
Already purchased? Access My Reports
```

## 3. Existing report lookup

After Tesla OAuth callback:

```pseudo
reports = findReportsForUser({
  tesla_account_id,
  stripe_customer_id,
  customer_email
})

if next == "access_reports":
  if reports.length > 0:
    redirect("/my-reports")
  else:
    redirect("/no-reports-found")

if next == "buy":
  redirect("/select-vehicle")
```

Do not use VIN alone as the only access rule because vehicles can be sold.

Recommended access signals:

- Tesla account ID
- Stripe customer ID
- Verified purchase email
- Secure report access token
- VIN only as a supporting signal

## 4. Before checkout, check for duplicate report

```pseudo
existingReport = findCompletedReport({
  user_id,
  tesla_account_id,
  stripe_customer_id,
  selected_vehicle_id,
  vin
})

if existingReport:
  showExistingReportPrompt()
else:
  continueToCheckout()
```

Existing report prompt:

```text
You already have a report for this vehicle.

[View Existing Report]
[Buy Updated Report]
```

## 5. Skip report selection if there is only one report type

If the only product is Verified Plus Report — $5, do not show a plan selection page.

Go from:

```text
Select Vehicle → Checkout
```

not:

```text
Select Vehicle → Choose Report → Checkout
```

## 6. Promo code behavior

Support URL promo codes:

```text
/?promo=freereport
```

If promo reduces total to `$0`:

- Hide card fields
- Hide Stripe payment form
- Change title to `Your report is free`
- Change CTA to `Generate Free Report`
- Collect only email

## 7. Report generation states

Use real backend job states instead of fake progress when possible:

```text
waking_vehicle
fetching_tesla_data
building_report
complete
failed
```

Frontend should poll:

```http
GET /api/reports/{reportId}/status
```

## 8. Report-ready actions

After completion, the top of the report should show:

```text
[Copy Link]
[Email Report]
[Save / Share PDF]
```

Do not make users scroll to the bottom to share or download the report.

## 9. Buyer Summary

The first section of the report should be plain English.

Example:

```text
Good: Battery health was successfully pulled from connected Tesla data.
Warning: Basic vehicle warranty appears expired.
Review: Recent alerts were found. Ask the seller to explain them.
```

Then show raw details below.

## 10. Suggested database fields

Reports table:

```text
id
user_id
tesla_account_id
tesla_vehicle_id
vin
vehicle_year
vehicle_make
vehicle_model
stripe_customer_id
stripe_checkout_session_id
customer_email
purchase_status
report_status
report_file_id
report_url
created_at
updated_at
completed_at
```

Optional report_access table:

```text
id
report_id
access_type
access_value
created_at
```

Example access values:

```text
report_id: rpt_123
access_type: tesla_account_id
access_value: tesla_abc123

report_id: rpt_123
access_type: stripe_customer_id
access_value: cus_abc123

report_id: rpt_123
access_type: email
access_value: customer@example.com
```

## 11. Key production endpoints

```http
GET /api/reports/my
POST /api/reports/recover
GET /api/reports/recover/verify?token=...
POST /api/checkout/create-session
POST /api/reports
GET /api/reports/{reportId}/status
GET /api/reports/{reportId}
POST /api/reports/{reportId}/email
GET /api/reports/{reportId}/pdf
```

## 12. Priority order

1. Same-tab Tesla redirect
2. Access My Reports flow
3. Duplicate report check before checkout
4. Skip report selection screen if only one product
5. Free-report checkout state
6. Report-ready actions at the top
7. Buyer Summary
8. Sticky mobile share bar
