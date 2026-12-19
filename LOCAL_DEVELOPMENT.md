day-1
# Local development

The project can run locally without MongoDB, Cloudinary, Razorpay, or an existing user account.

Start the backend in one terminal:

```bash
cd Backend
npm run start:local
```

Start the frontend in a second terminal:

```bash
cd Frontend
npm run dev
```

Open the URL printed by Vite, then use the development login shown on the login page:

- Username: `demo`
- Password: `demo123456`

Local demo registrations are stored in memory and reset when the backend restarts. Registration fees are zero and uploaded files are kept as local data URLs, so the full registration form can be exercised without external credentials.

The registration form includes an optional event step. The local demo provides one sample free event. After successful academy registration, the app opens the member ID card screen. The card can be downloaded as an SVG or printed/saved as a PDF, and it is also available later from the profile page.

For a real deployment, provide `MONGO_URI`, Cloudinary variables, Razorpay variables, and a strong `JWT_SECRET` in `Backend/.env`, then run the normal `npm start` command.