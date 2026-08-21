<img width="1895" height="858" alt="Screenshot 2026-08-21 151227" src="https://github.com/user-attachments/assets/444d8ada-b21b-4d33-ab4f-e016aab62ff5" /># 🎟️ Online Ticket Booking System

A full-stack **Online Ticket Booking System** built with **React.js, Spring Boot, MySQL, Docker, and Jenkins**.

The system allows users to browse events, select seats, book tickets, manage bookings, and provides administrators with tools to manage users, events, and bookings.

---

## 💬 Project Overview

The **Online Ticket Booking System** provides a complete digital ticket-booking experience.

Users can:

* 👤 Register and log in
* 🎭 Browse available events
* 🎫 Select available seats
* 💳 Book tickets
* 📋 View their bookings
* ❌ Cancel bookings
* 👤 Manage their profile

Administrators can:

* 📊 View the admin dashboard
* 🎭 Manage events
* 👥 Manage users
* 🎫 Manage bookings
* 👤 Manage administrator profile

---

## 🛠️ Technology Stack

| Layer                | Technology      |
| -------------------- | --------------- |
| Frontend             | React.js + Vite |
| Styling              | CSS             |
| Backend              | Spring Boot     |
| Programming Language | Java 21         |
| Database             | MySQL 8.0       |
| API                  | REST API        |
| Web Server           | Nginx           |
| Containerization     | Docker          |
| Orchestration        | Docker Compose  |
| CI/CD                | Jenkins         |
| Version Control      | Git + GitHub    |
| Build Tool           | Maven           |

---

## 🏗️ System Architecture

```text
                    👤 User
                      │
                      ▼
              ┌─────────────────┐
              │ React Frontend  │
              │   Port : 3000   │
              └────────┬────────┘
                       │
                       ▼
              ┌─────────────────┐
              │ Spring Boot API │
              │   Port : 8081   │
              └────────┬────────┘
                       │
                       ▼
              ┌─────────────────┐
              │   MySQL 8.0     │
              │    Database     │
              └─────────────────┘


             CI/CD Pipeline

 GitHub ──► Jenkins ──► Docker Build
                         │
                         ▼
                  Docker Compose
                         │
              ┌──────────┼──────────┐
              ▼          ▼          ▼
           MySQL     Backend    Frontend
```

---

## 🐳 Docker Deployment

The application is containerized using Docker.

### Containers

```text
ticket-booking-mysql
ticket-booking-backend
ticket-booking-frontend
```

### Ports

```text
Frontend  → http://localhost:3000
Backend   → http://localhost:8081
Jenkins   → http://localhost:8090
MySQL     → Docker internal network
```

---

## 🔄 Jenkins CI/CD Pipeline

The project uses Jenkins to automate deployment.

```text
GitHub
   ↓
Checkout
   ↓
Check Docker
   ↓
Build Docker Images
   ↓
Deploy Application
   ↓
Verify Containers
   ↓
Wait for Backend
   ↓
Verify Backend API
   ↓
✅ Deployment Successful
```

Every deployment can retrieve the latest code from GitHub, build the Docker images, start the containers, and verify that the backend API is responding.

---

## 🚀 Running the Project

### 1. Clone the repository

```bash
git clone https://github.com/Sanyukta-14/OnlineTicketBookingSystem-Deployment.git
```

### 2. Open the project

```bash
cd OnlineTicketBookingSystem-Deployment
```

### 3. Configure environment variables

Create a `.env` file:

```env
MYSQL_ROOT_PASSWORD=your_mysql_password
MYSQL_DATABASE=ticket_booking_db
SPRING_DATASOURCE_USERNAME=root
SPRING_DATASOURCE_PASSWORD=your_mysql_password
```

> ⚠️ Never commit `.env` or database passwords to GitHub.

### 4. Start Docker Compose

```bash
docker compose up -d
```

### 5. Check containers

```bash
docker compose ps
```

### 6. Open the application

```text
http://localhost:3000
```

---

## 🔌 Backend API

Example endpoints:

```text
GET    /api/events
GET    /api/users
POST   /api/users
POST   /api/bookings
GET    /api/bookings
```

The backend REST API is available at:

```text
http://localhost:8081
```

---

## 🧪 API Verification

The deployment pipeline verifies the backend using:

```bash
curl http://localhost:8081/api/events
```

A successful response returns the available event information.

Example:

```json
[
  {
    "name": "Mumbai Music Night",
    "date": "2026-09-15",
    "time": "19:00:00",
    "venue": "Mumbai",
    "ticketPrice": 500.0,
    "category": "Concert",
    "id": 1
  }
]
```

---

## 📁 Project Structure

```text
OnlineTicketBookingSystem-Deployment/
│
├── backend/
│   └── ticket-booking-backend/
│       ├── src/
│       ├── pom.xml
│       └── Dockerfile
│
├── frontend/
│   └── ticket-booking-frontend/
│       ├── src/
│       ├── public/
│       ├── package.json
│       ├── nginx.conf
│       └── Dockerfile
│
├── docker-compose.yml
├── .env
└── README.md
```

---

## 👤 User Features

### 🔐 Authentication

Users can register and log in to access the booking system.

### 🎭 Events

Users can browse available events and view:

* Event name
* Date
* Time
* Venue
* Category
* Ticket price

### 💺 Seat Selection

Users can select available seats before confirming their booking.

### 🎟️ Booking

The booking process includes:

```text
Select Event
     ↓
Select Seats
     ↓
Enter Booking Details
     ↓
Confirm Booking
     ↓
Booking Created
```

### 📋 My Bookings

Users can view their existing bookings and manage them.

---

## 👨‍💼 Admin Features

The administrator dashboard provides:

* 📊 Dashboard
* 🎭 Event management
* 👥 User management
* 🎫 Booking management
* 👤 Admin profile

---

## 🔒 Security

The project includes Spring Security configuration and API-level access control.

Sensitive configuration such as database passwords should be stored outside the Git repository using environment variables.

---

## 📸 Screenshots

### 🏠 Home / Events
<img width="1889" height="857" alt="Screenshot 2026-08-21 152842" src="https://github.com/user-attachments/assets/d632b481-1c6f-4c85-9237-24409ec737e0" />
<img width="1895" height="858" alt="Screenshot 2026-08-21 151227" src="https://github.com/user-attachments/assets/9363c7d4-d235-489c-94ed-6d5d520a40c0" />
<img width="1892" height="857" alt="Screenshot 2026-08-21 151348" src="https://github.com/user-attachments/assets/af6034fa-a1ec-4921-9ed6-d59ed91c03f0" />
<img width="1888" height="862" alt="Screenshot 2026-08-21 151254" src="https://github.com/user-attachments/assets/36034df8-d1d1-4b91-9cfe-86b4ebfd57d3" />
<img width="1888" height="861" alt="Screenshot 2026-08-21 151322" src="https://github.com/user-attachments/assets/d4981b91-c9b3-48ec-b721-ed0fdaef75e2" />
<img width="1891" height="860" alt="Screenshot 2026-08-21 151407" src="https://github.com/user-attachments/assets/f248bfb0-8f2a-455e-8393-ad64f826ea7b" />
<img width="1886" height="850" alt="Screenshot 2026-08-21 151440" src="https://github.com/user-attachments/assets/488dd375-cea4-4203-ac3c-e9e687cf0af4" />
<img width="1886" height="848" alt="Screenshot 2026-08-21 151455" src="https://github.com/user-attachments/assets/064f5f9f-e9ea-42c4-813d-aab883025858" />


### 🎟️ Seat Selection

<img width="1887" height="848" alt="Screenshot 2026-08-21 151513" src="https://github.com/user-attachments/assets/044d12bc-f4ef-4f71-88c7-f91485e570f2" />
<img width="1891" height="857" alt="Screenshot 2026-08-21 151533" src="https://github.com/user-attachments/assets/cf6450c2-c352-456c-913a-ef004efc0e5b" />


### 💳 Booking

<img width="1885" height="860" alt="Screenshot 2026-08-21 151607" src="https://github.com/user-attachments/assets/d5d44257-54b9-4dc7-81c4-b8ca2b796a9d" />
<img width="1884" height="859" alt="Screenshot 2026-08-21 151625" src="https://github.com/user-attachments/assets/9f3fb795-422b-4028-a64b-d6bfd090b53a" />


### 📋 My Bookings

<img width="1890" height="856" alt="Screenshot 2026-08-21 151640" src="https://github.com/user-attachments/assets/d775e481-4775-4ddf-bb00-21d51869c4f1" />
<img width="1892" height="852" alt="Screenshot 2026-08-21 151706" src="https://github.com/user-attachments/assets/db87190c-7626-479e-9463-f8a7d67edb72" />
<img width="1891" height="850" alt="Screenshot 2026-08-21 151719" src="https://github.com/user-attachments/assets/e7777d41-0336-412e-811e-31b988a92bc5" />


### 👨‍💼 Admin Dashboard

<img width="1891" height="851" alt="Screenshot 2026-08-21 151834" src="https://github.com/user-attachments/assets/383f4938-bc34-4ed2-bfb3-cd85310b4457" />
<img width="1887" height="856" alt="Screenshot 2026-08-21 151853" src="https://github.com/user-attachments/assets/40e0d57b-3e7a-46ab-864b-b572f113f492" />
<img width="1891" height="856" alt="Screenshot 2026-08-21 151910" src="https://github.com/user-attachments/assets/402539bc-bc06-41f5-a92f-842d6c01566c" />


### ⚙️ Jenkins Pipeline

<img width="570" height="668" alt="Screenshot 2026-08-21 152039" src="https://github.com/user-attachments/assets/3f979625-f68f-4dca-b73a-0b74b700d003" />


---

## 🔮 Future Enhancements

Possible future improvements include:

* 💳 Online payment gateway
* 📧 Email booking confirmation
* 📱 Responsive mobile application
* 🎫 QR-code ticket validation
* 🔔 Booking notifications
* ☁️ Cloud deployment
* 📈 Advanced admin analytics
* 🔐 Improved authentication and authorization

---

## 📌 Project Status

**Status: ✅ Completed**

The application has been successfully tested with Docker and deployed through a Jenkins CI/CD pipeline.

---

## 👩‍💻 Author

**Sanyukta Nagvekar**

Online Ticket Booking System
Built using React.js, Spring Boot, MySQL, Docker, and Jenkins.

---

⭐ If you found this project useful, consider giving the repository a star!
