File structure

/src
│
├── /assets
│   └── [images, icons, etc.]
│
├── /components
│   └── [Reusable UI components like Navbar, Footer, PostCard, etc.]
│
├── /layouts
│   └── WebsiteLayout.jsx
│   └── DashboardLayout.jsx
│
├── /pages
│   ├── /public
│   │   ├── Home.jsx
│   │   ├── AboutUs.jsx
│   │   ├── ContactUs.jsx
│   │   ├── Login.jsx
│   │   └── Register.jsx
│   ├── /protected
│   │   ├── Explore.jsx
│   │     ├── PostDetails.jsx
│   │   ├── MyPosts.jsx
│   │     ├── AddEditPost.jsx
│   │   └── Profile.jsx
│
├── /routes
│   └── AppRoutes.jsx
│
├── /context
│   └── AuthContext.jsx
│
├── /utils
│   └── [API helpers, form validators, constants, etc.]
│
├── /services
│   └── api.js
│
├── App.jsx
└── main.jsx
