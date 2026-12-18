# Start here — Frigga Cloud MERN assessment

## 1. Run on Windows

1. Install Node.js 22 LTS, Git and VS Code if needed.
2. Extract the ZIP and open the PlacementPulse folder (containing package.json) in VS Code.
3. Open Terminal → New Terminal (PowerShell):

```powershell
node -v
npm -v
npm ci
npm run demo
```

Open http://localhost:5000. The demo uses a temporary real MongoDB database and fictional records. First start may download MongoDB. Ctrl+C stops it and discards demo data.

To save records persistently, follow **Option B** in README.md: configure local MongoDB or Atlas, create server/.env, then npm run dev.

## 2. Complete mandatory Code0 activities

The initial project was prepared with ChatGPT assistance. Code0 must still be used in your own VS Code.

- In VS Code, press Ctrl+Shift+X. Search for Code0 by Frigga (extension ID frigga.code0). Install from the official link in the assessment and follow its setup/sign-in if required.
- Open docs/CODE0_ACTIVITY_LOG.md. Complete 3–5 of the five activities and independently verify any changes.
- Record your actual prompt, suggestion, verification and outcome. Document real changes or explain why you rejected unsuitable suggestions.
- Update README.md and the activity log. Remove pending labels and placeholders only after genuine completion.
- Run npm test, npm run test:db, and npm run build again.

## 3. Review your implementation

Start the application. Create, edit, filter and delete a record. Refresh to verify persistence. Try invalid inputs. Read docs/EXPLANATION.md and explain the implementation in your own words.

## 4. Publish on GitHub

GitHub is not authenticated in the project-building environment; publish from your own account. Never share your password/token in chat.

1. Sign in at https://github.com/new.
2. Repository name: placement-pulse; description: MERN internship and placement application tracker; choose **Public**.
3. Do not initialize with README, .gitignore, or license because the project contains its README and .gitignore already.
4. From the extracted folder, run:

```powershell
git init
git add .
git status
git commit -m "Build PlacementPulse MERN application tracker"
git branch -M main
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/placement-pulse.git
git push -u origin main
```

Replace YOUR_GITHUB_USERNAME. Complete GitHub's login prompt if needed. If Git asks for author identity, set git config user.name and git config user.email to your actual name and verified email.

Check git status before committing: environment credentials, private application data, node_modules and build files must not be staged. Open your public URL and confirm source, README, screenshots, completed Code0 log and CI checks are visible.

## 5. Submit after verification

Use this email draft **only after completing the Code0 activities and publishing the repository**.

**Subject:** Software Developer Intern Assessment Submission – Matam Manasa

Dear Ms. Arushi Sharma,

Thank you for the opportunity to complete the Software Developer Intern assessment.

I have completed PlacementPulse, a MERN stack application that helps students track internship and placement applications, statuses, priorities, deadlines, and notes.

GitHub repository: [INSERT YOUR PUBLIC REPOSITORY LINK]

The repository includes the source code, setup instructions, screenshots, testing details, known limitations, and my documented Code0 development activities.

Thank you for your time and consideration. I look forward to your feedback.

Regards,  
Matam Manasa

The assessment deadline is 72 hours after receipt. Verify your email's receipt time.
