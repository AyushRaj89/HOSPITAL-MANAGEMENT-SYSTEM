##BACKEND STRUCTURE

backend/
│
├── config/
│   └── db.js
│
├── controllers/
│   ├── authController.js
│   ├── patientController.js
│   ├── doctorController.js
│   ├── appointmentController.js
│   └── bedController.js
│
├── middleware/
│   ├── authMiddleware.js
│   ├── roleMiddleware.js
│   └── errorMiddleware.js
│
├── models/
│   ├── User.js
│   ├── Patient.js
│   ├── Doctor.js
│   ├── Appointment.js
│   ├── Ward.js
│   └── Bed.js
│
├── routes/
│   ├── authRoutes.js
│   ├── patientRoutes.js
│   ├── doctorRoutes.js
│   ├── appointmentRoutes.js
│   └── bedRoutes.js
│
├── utils/
│   └── generateToken.js
│
├── .env
├── server.js
└── package.json