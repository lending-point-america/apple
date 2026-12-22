# Support cancellation form

Open the target spreadsheet and select Extensions > Apps Script. In a new project, paste all of Code.gs into the script editor and save. Preserve any existing project code.

Select Deploy > New deployment > Web app. Execute as the sheet owner and restrict access to intended submitters. Authorize the script. Keep spreadsheet access limited to trusted reviewers. Distribute the deployed /exec URL only after testing it with fictional data. Verify that exactly one row appears in tab 545305617. A submission records a request for review only.

An empty tab gets headers automatically. An existing tab must have these exact headings starting at A1, in order.

Timestamp | Name | Email | Address | City | State | ZIP code | Phone number | Bank name | Additional field 1 | Additional field 2 | Refund amount (USD)

If the layout differs, adapt Code.gs to match before deploying. Check Apps Script Executions for failed submissions. Check the sheet before retrying an unconfirmed save.

Opening index.html locally only validates sample data. Save your JPEG logo as logo/logo.jpg and refresh index.html to preview it. After changing the logo or index.html, run .\build.ps1 in PowerShell to regenerate Code.gs and update the deployment with a new version.

