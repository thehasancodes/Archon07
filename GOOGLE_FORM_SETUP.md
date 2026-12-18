# Team member Google Form

Use [create-team-member-form.gs](create-team-member-form.gs) to create the form.

1. Open [script.google.com](https://script.google.com) and create a new project.
2. Copy the contents of `create-team-member-form.gs` into the editor.
3. Select `createArchonTeamMemberForm` and click **Run**.
4. Allow Google Forms and Google Sheets permissions.
5. Open the **FORM EDIT URL** from the execution log.
6. Find the question named `PHOTO UPLOAD — REPLACE THIS QUESTION WITH FILE UPLOAD`.
7. Delete it, add a **File upload** question, allow image files only, set maximum files to `1`, and make it required.
8. Share the **FORM RESPONSE URL** with your team.

The script creates a linked Google Sheet for all submitted answers. File uploads are stored in Google Drive by Google Forms. Respondents may need to sign in to a Google account to upload a file.
