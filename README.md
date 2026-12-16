# Creators.app | PurpleMerit frontend assignment

**Live demo:** [Open the deployed app](https://purplemerit-assignment-kappa.vercel.app)

A frontend implementation of the Figma creator registration, login, and booking flows. Built with Next.js, React, TypeScript, and Tailwind CSS.

## Run locally

Use Node.js 20.9 or newer. Run these commands from the project folder:

```sh
npm install
npm run dev
```

Open **http://localhost:3000**. No environment variables or external accounts are required.

## Review the main flows

1. **Sign in and recover a password.** Choose **Sign In**. Use `aanya@example.com` and the demo password `Creator123!`. On the password screen, **Forgot password?** opens the reset request and inbox confirmation.
2. **Register and complete your profile.** Use `new.creator@example.com` and a sample password such as `Creator123!`. Try the reserved username `aanya`, then pick an available suggestion. You can upload and crop a PNG or JPG under 5 MB, then customize the website preview. To try mobile sign-in, use `98765 43210` and verification code `123456`.
3. **Set up and manage bookings.** From the creator dashboard, select **Bookings → Set up bookings**. Change a time slot or booking rule, then **Save availability**. Select **Bookings** to return to the request list and open, accept, or decline a sample request. The **Home** page shows the upcoming call reminder.

## Checks

```sh
npm run typecheck
npm test
npm run build
```

## Demo scope

Authentication, notifications, bookings, and call and refund actions are simulated. No emails or SMS are sent, no money moves, and no camera or microphone connection is opened. Test credentials and profile photos stay in the browser; creator settings and decisions are kept in local browser storage. The website customization is a preview, not a published site.
