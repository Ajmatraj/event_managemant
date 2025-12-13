
---
# 🎟️ Event Management & Ticket Booking System


## 📌 Introduction

This project is an advanced **Event Management and Ticket Booking System** designed to simplify how users browse events, book tickets, make online payments, and interact with event organizers.

The platform supports:

* Concerts
* Celebrity shows
* Festivals
* Stage performances

Organizers can publish events, manage ticket types, upload images and videos, track bookings and payments, manage sponsorships and advertisements, and collect user feedback.

The system is built using **Next.js API Routes, Prisma ORM, and PostgreSQL**, ensuring a secure, scalable, and fully relational backend with **role-based access control** (Admin, Organizer, User).

---

## 📋 Table of Contents

1. Introduction
2. Functional & Non-Functional Requirements
3. Key Features
4. Data Models
5. Schema Relations
6. Installation Steps
7. Screenshots
8. GitHub Repository
9. Workflow Diagram
10. Future Enhancements

---

## ⚙️ Functional & Non-Functional Requirements

### ✅ Functional Requirements

* User registration, login, and profile management
* Organizer event creation, update, and deletion
* Event browsing by category, type, date, and popularity
* Dynamic ticket type creation (VIP, General, etc.)
* Ticket booking with online payment (eSewa)
* Feedback and survey submission after events
* Notifications for bookings, updates, and reminders
* Admin management of users, events, tickets, and reports
* Image and video uploads for events
* Contact inquiry and customer support handling

---

### 🚀 Non-Functional Requirements

* **Performance:** 200–300ms average API response time
* **Scalability:** Supports concurrent bookings and high traffic
* **Security:** JWT authentication, password hashing, RBAC
* **Data Integrity:** Prisma relations and constraints
* **Usability:** Simple and intuitive UI
* **Compatibility:** Web, tablet, and mobile devices
* **Reliability:** No double booking or payment mismatches

---

## 🌟 Key Features

* Event listing with advanced search and filtering
* Ticket booking with QR code generation
* Online payment integration
* Organizer dashboard
* Feedback and survey system
* Notification system
* Contact inquiries and admin panel
* Event images and promo videos
* Event categories and highlights
* User profile with avatar support

---

## 🗂️ Data Models

* **User**
* **RoleTable**
* **Event**
* **EventCategory**
* **TicketType**
* **Ticket**
* **Payment**
* **Feedback**
* **Survey**
* **Advertisement**
* **Sponsorship**
* **Image**
* **Video**
* **Notification**
* **Contact**

---

## 🔗 Schema Relations

* Users ↔ Roles
* Organizers ↔ Events
* Events ↔ TicketTypes, Tickets, Media
* Events ↔ Feedback, Surveys
* Events ↔ Advertisements, Sponsorships
* Users ↔ Payments, Notifications

---

## 🛠️ Installation Steps

### 📌 Prerequisites

* Node.js (latest version)
* PostgreSQL
* Git
* Cloudinary account

---

### 🔧 Setup

1. **Clone the repository**

```bash
git clone https://github.com/Ajmatraj/event_managemant.git
cd event_managemant
```

2. **Install dependencies**

```bash
npm install
# or
npm install --legacy-peer-deps
```

3. **Create `.env` file**

```env
DATABASE_URL=
JWT_SECRET=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
ESEWA_SECRET_KEY=
DOMAIN=http://localhost:3000
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
```

4. **Prisma setup**

```bash
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

5. **Start the development server**

```bash
npm run dev
```

6. **Open in browser**

```
http://localhost:3000
```

---

## 🖼️ Screenshots


![Event Listing](screenshots/Screenshot%202025-12-12%20234615.png)
![Event Details](screenshots/Screenshot%202025-12-12%20234814.png)
![Ticket Booking](screenshots/Screenshot%202025-12-12%20234903.png)
![Payment](screenshots/Screenshot%202025-12-12%20234914.png)
![Organizer Dashboard](screenshots/Screenshot%202025-12-12%20234938.png)
![Admin Panel](screenshots/Screenshot%202025-12-12%20235010.png)
![Admin Panel](screenshots/Screenshot%202025-12-12%20235023.png)
![Admin Panel](screenshots/Screenshot%202025-12-12%20235049.png)

---

## 🔗 GitHub Repository

👉 [https://github.com/Ajmatraj/event_managemant.git](https://github.com/Ajmatraj/event_managemant.git)

---

## 🔄 Workflow Diagram

### 👤 User Workflow

* Browse events
* View event details
* Book tickets
* Make online payment
* Receive QR ticket
* Attend event
* Submit feedback

### 🛠️ Admin / Organizer Workflow

* Create and manage events
* Manage ticket types
* Upload media
* Track bookings and payments
* Manage ads and sponsorships
* Review feedback and reports

---


## 📄 License

This project is developed for **academic and educational purposes**.

---

