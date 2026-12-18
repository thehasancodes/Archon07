/**
 * Creates the ARCHON/07 team-member information form and a response sheet.
 *
 * Run createArchonTeamMemberForm() once from script.google.com.
 * Google Apps Script cannot create a File upload question programmatically,
 * so after running this script replace the marked PHOTO UPLOAD placeholder
 * with a Google Forms "File upload" question.
 */
function createArchonTeamMemberForm() {
  var form = FormApp.create('ARCHON/07 — Team Member Information');
  var responses = SpreadsheetApp.create('ARCHON/07 — Team Member Responses');

  form
    .setDescription(
      'Submit your complete team-member information for the ARCHON/07 website. ' +
      'Please upload one clear profile photo when the PHOTO UPLOAD question is added.'
    )
    .setCollectEmail(true)
    .setProgressBar(true)
    .setConfirmationMessage('Thanks — your ARCHON/07 profile has been submitted.')
    .setDestination(FormApp.DestinationType.SPREADSHEET, responses.getId());

  form.addSectionHeaderItem()
    .setTitle('Basic information')
    .setHelpText('These values become the member profile shown on the website.');

  addText(form, 'Full name', 'Example: Mehedi Hasan', true);
  addText(form, 'Short ID', 'Lowercase, no spaces. Example: meh', true);
  addText(form, 'Initials', 'Example: MH', true);
  addText(form, 'Role / position', 'Example: Full-Stack Lead', true);
  addParagraph(form, 'Bio', 'Write a short 1–3 sentence introduction.', true);
  addText(form, 'Brand color', 'Hex color. Example: #3D7BFF', true);

  form.addSectionHeaderItem()
    .setTitle('Photo')
    .setHelpText('The website needs the submitted image itself, not an image path.');

  // Replace this paragraph question manually with a File upload question.
  addParagraph(
    form,
    'PHOTO UPLOAD — REPLACE THIS QUESTION WITH FILE UPLOAD',
    'In the Form editor, delete this question and choose Add question → File upload. Accept images only, maximum 1 file, and make it required.',
    false
  );

  form.addSectionHeaderItem()
    .setTitle('Skills')
    .setHelpText('Use the same information format as public/data.js.');

  addParagraph(form, 'Tech stack', 'Comma-separated. Example: React, Three.js, TypeScript, Figma', true);
  addParagraph(form, 'Skill levels', 'One per line, using this format: Frontend=95\nMotion & 3D=90\nUI Design=80', true);

  form.addSectionHeaderItem()
    .setTitle('Links')
    .setHelpText('Paste complete public URLs. Leave optional fields blank if you do not have them.');

  addText(form, 'GitHub URL', 'Example: https://github.com/your-username', true);
  addText(form, 'LinkedIn URL', 'Example: https://linkedin.com/in/your-username', false);
  addText(form, 'Personal website URL', 'Example: https://your-site.com', false);

  Logger.log('FORM EDIT URL: ' + form.getEditUrl());
  Logger.log('FORM RESPONSE URL: ' + form.getPublishedUrl());
  Logger.log('RESPONSE SHEET URL: ' + responses.getUrl());
}

function addText(form, title, helpText, required) {
  form.addTextItem()
    .setTitle(title)
    .setHelpText(helpText)
    .setRequired(required);
}

function addParagraph(form, title, helpText, required) {
  form.addParagraphTextItem()
    .setTitle(title)
    .setHelpText(helpText)
    .setRequired(required);
}
