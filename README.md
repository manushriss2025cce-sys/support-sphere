# SupportSphere – Customer Support & Helpdesk Management System

## 1. Project Overview

SupportSphere is a web-based customer support and helpdesk management platform developed using the MERN stack.

It provides a centralised system where customers can raise support tickets, staff can manage and resolve assigned tickets, and administrators can monitor support activities.

The main goal is to simplify ticket management, improve communication and make customer support operations more organised.

## 2. Live Application Links

- **Frontend:** https://support-sphere-pink.vercel.app
- **Backend:** https://support-sphere.onrender.com
- **GitHub Repository:** https://github.com/manushriss2025cce-sys/support-sphere
   -  LOGIN AS ADMIN: EMAIL:manushri.ss2025cce@sece.ac.in  PASS:manu09anithaa
   -  LOGIN AS STAFF: EMAIL:manushriss207@gmail.com        PASS:manu09anithaa
   -  LOGIN AS CUSTOMER: EMAIL: YOU CAN CREATE YOUR OWN AND REGISTER AND LOGIN USING IT!!

## 3. Technology Stack

### Frontend
- React.js
- Vite
- Tailwind CSS
- React Router
- Axios
- Lucide React

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs
- Nodemailer
- Helmet
- CORS

### Deployment
- Vercel – Frontend Hosting
- Render – Backend Hosting
- MongoDB Atlas – Database Hosting

## 4. User Roles

### Customer
- Register and log in.
- Create support tickets.
- View personal tickets.
- Track ticket status.
- Communicate through ticket conversations.
- Manage profile.

### Staff
- View assigned tickets.
- Manage ticket progress.
- Update ticket status.
- Respond to customer queries.

### Administrator
- Manage users and roles.
- View all support tickets.
- Assign tickets to staff.
- Monitor audit logs.
- Manage SLA settings.
- View dashboard analytics.

## 5. Main Features

- User registration and login.
- Role-based dashboards.
- Ticket creation and management.
- Ticket assignment.
- Ticket status updates.
- Ticket conversation system.
- Email notifications.
- Notification panel.
- Forgot and reset password.
- User management.
- Audit logs.
- SLA management.
- Dashboard analytics.
- AI Assistant interface.

## 6. Project Structure

```text
support-sphere/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── ...
│   ├── package.json
│   └── ...
│
├── server/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── controllers/
│   ├── package.json
│   └── server.js
│
└── README.md
```

## 7. Local Installation and Setup

### Prerequisites
- Node.js
- npm
- MongoDB Atlas account
- Git

### Clone Repository

```bash
git clone https://github.com/manushriss2025cce-sys/support-sphere.git
cd support-sphere
```

### Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the server folder and configure the required environment variables:

- `MONGO_URI`
- `JWT_SECRET`
- Email configuration variables, if required by your server.

Start the backend:

```bash
npm start
```

### Frontend Setup

Open another terminal:

```bash
cd client
npm install
```

Create or configure the frontend environment variable:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## 8. Deployment

The frontend is deployed on Vercel, the backend is deployed on Render, and MongoDB Atlas is used for cloud database hosting.

Production environment variables are configured through the respective hosting platforms.

## 9. Future Enhancements

- Real-time communication using WebSockets.
- Advanced AI-assisted ticket classification.
- File attachments for support tickets.
- Enhanced reporting and analytics.
- Additional security and automated testing.

## 10. Conclusion

SupportSphere aims to provide an organised and accessible customer support platform that connects customers, support staff and administrators through a centralised ticket management system.
