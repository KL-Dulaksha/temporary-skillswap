// ===== SkillSwap Mock Data =====
const SkillSwapData = {
  currentUser: {
    id: "nimesha",
    name: "Nimesha Silva",
    avatar: "https://i.pravatar.cc/150?u=nimesha",
    role: "UoM CS Student · B.Sc Developer",
    tagline: "B.Sc. CS Undergraduate · Peer Mentor & Software Enthusiast",
    university: "University of Moratuwa · Computer Science & Engineering",
    location: "Sri Lanka",
    verified: true,
    bio: "I'm a passionate developer who loves technology, clean code and solving real-world problems. I'm always excited to learn new skills and share what I know with fellow university students.",
    rating: 4.8,
    reviewsCount: 98,
    stats: {
      activeExchanges: 12,
      communityRating: 4.8,
      skillsShared: 8,
      sessionsCompleted: 3
    },
    teachSkills: [
      { name: "Python", level: "Advanced", category: "Tech" },
      { name: "Django", level: "Intermediate", category: "Tech" },
      { name: "HTML & CSS", level: "Advanced", category: "Tech" },
      { name: "Git & GitHub", level: "Intermediate", category: "Tech" }
    ],
    learnSkills: [
      { name: "Graphic Design", category: "Design" },
      { name: "Figma", category: "Design" },
      { name: "UI/UX Design", category: "Design" }
    ],
    availability: [
      { day: "Mon", time: "6PM - 9PM", active: true },
      { day: "Tue", time: "6PM - 9PM", active: true },
      { day: "Wed", time: "6PM - 9PM", active: true },
      { day: "Thu", time: "6PM - 9PM", active: true },
      { day: "Fri", time: "6PM - 9PM", active: true },
      { day: "Weekends", time: "Free", active: true }
    ],
    preferences: ["Programming", "Cybersecurity", "Linux", "Cloud Computing", "Boxing", "Fitness"],
    lookingFor: "Skill exchange, Learning, and Collaboration",
    account: {
      email: "nimesha.silva@example.com",
      passwordMasked: "••••••••••••",
      notifications: "All notifications enabled"
    }
  },

  categories: [
    { id: "Tech", name: "Programming", count: "12k+", icon: "code", desc: "Web, Python, Java" },
    { id: "Design", name: "Design", count: "980+", icon: "palette", desc: "UI/UX, Graphic Design" },
    { id: "Languages", name: "Languages", count: "850+", icon: "languages", desc: "English, Sinhala, Japanese" },
    { id: "Creative", name: "Creative", count: "670+", icon: "video", desc: "Video Editing, Music" },
    { id: "Business", name: "Business", count: "720+", icon: "briefcase", desc: "Marketing, Sales, Data" },
    { id: "Lifestyle", name: "Lifestyle & Tech", count: "930+", icon: "sparkles", desc: "AI, Public Speaking" }
  ],

  students: [
    {
      id: "kavindu",
      name: "Kavindu Perera",
      avatar: "https://i.pravatar.cc/150?u=kavindu",
      role: "UoM Designer",
      tagline: "UI/UX Designer · Design Systems & Wireframing Mentor",
      university: "University of Moratuwa · Design Dept",
      location: "Sri Lanka",
      verified: true,
      rating: 4.8,
      reviewsCount: 120,
      bio: "UI/UX designer and design system advocate. Passionate about prototyping in Figma and learning frontend engineering in exchange.",
      teachSkills: [
        { name: "Figma", level: "Advanced", category: "Design" },
        { name: "UI/UX Design", level: "Advanced", category: "Design" }
      ],
      learnSkills: [
        { name: "Python", category: "Tech" },
        { name: "Data Science", category: "Tech" }
      ],
      availabilityType: "Weekdays",
      availabilityDays: "Weekdays · 5PM - 8PM",
      stats: { exchanges: 14, rating: 4.8, shared: 6, sessions: 9 },
      reviews: [
        { name: "Kasun Perera", avatar: "https://i.pravatar.cc/150?u=kasun", rating: 5, text: "Explains concepts clearly and makes learning enjoyable." },
        { name: "Tharushi Fernando", avatar: "https://i.pravatar.cc/150?u=tharushi", rating: 5, text: "Very helpful with Figma fundamentals and auto-layout." }
      ]
    },
    {
      id: "nimesha",
      name: "Nimesha Silva",
      avatar: "https://i.pravatar.cc/150?u=nimesha",
      role: "UoM CS Student · B.Sc Developer",
      tagline: "B.Sc. CS Undergraduate · Peer Mentor & Software Enthusiast",
      university: "University of Moratuwa · Computer Science",
      location: "Sri Lanka",
      verified: true,
      rating: 4.7,
      reviewsCount: 98,
      bio: "I enjoy building useful software and helping others get started with programming fundamentals.",
      teachSkills: [
        { name: "Python", level: "Advanced", category: "Tech" },
        { name: "Machine Learning", level: "Intermediate", category: "Tech" },
        { name: "Django", level: "Intermediate", category: "Tech" }
      ],
      learnSkills: [
        { name: "Graphic Design", category: "Design" },
        { name: "Figma", category: "Design" }
      ],
      availabilityType: "Weekdays",
      availabilityDays: "Weekdays · Evenings",
      stats: { exchanges: 12, rating: 4.8, shared: 8, sessions: 3 },
      reviews: [
        { name: "Kasun Perera", avatar: "https://i.pravatar.cc/150?u=kasun", rating: 5, text: "Explains concepts clearly and makes learning enjoyable." },
        { name: "Tharushi Fernando", avatar: "https://i.pravatar.cc/150?u=tharushi", rating: 5, text: "Very helpful with Python fundamentals." }
      ]
    },
    {
      id: "tharushi",
      name: "Tharushi Fernando",
      avatar: "https://i.pravatar.cc/150?u=tharushi",
      role: "UoM Student",
      tagline: "Business Analytics Student · Data Modeling & Financial Analysis",
      university: "University of Moratuwa · Analytics",
      location: "Sri Lanka",
      verified: true,
      rating: 4.9,
      reviewsCount: 76,
      bio: "Spreadsheets enthusiast and business analyst. Eager to master video editing and motion graphics in return.",
      teachSkills: [
        { name: "Microsoft Excel", level: "Advanced", category: "Business" },
        { name: "Data Analysis", level: "Advanced", category: "Tech" }
      ],
      learnSkills: [
        { name: "Video Editing", category: "Creative" },
        { name: "Photography", category: "Creative" }
      ],
      availabilityType: "Weekends",
      availabilityDays: "Weekends · Afternoon",
      stats: { exchanges: 19, rating: 4.9, shared: 7, sessions: 11 },
      reviews: [
        { name: "Nimesha Silva", avatar: "https://i.pravatar.cc/150?u=nimesha", rating: 5, text: "Mastered Excel VLOOKUP and pivot dashboards in just 2 sessions!" },
        { name: "Dilini Rathnayaka", avatar: "https://i.pravatar.cc/150?u=dilini", rating: 5, text: "Super patient teacher with clear real-world business cases." }
      ]
    },
    {
      id: "sasindu",
      name: "Sasindu Wijesinghe",
      avatar: "https://i.pravatar.cc/150?u=sasindu",
      role: "UoM Engineer",
      tagline: "Mechanical Engineering Student · Vector Artist & Photoshop Specialist",
      university: "University of Moratuwa · Mechanical Eng",
      location: "Sri Lanka",
      verified: false,
      rating: 4.7,
      reviewsCount: 70,
      bio: "Creative engineer specializing in vector design, branding and Photoshop compositing.",
      teachSkills: [
        { name: "Photoshop", level: "Advanced", category: "Design" },
        { name: "Illustrator", level: "Intermediate", category: "Design" }
      ],
      learnSkills: [
        { name: "Business Strategy", category: "Business" },
        { name: "Presentation Skills", category: "Lifestyle" }
      ],
      availabilityType: "Weekdays",
      availabilityDays: "Mon & Thu · 6PM - 8PM",
      stats: { exchanges: 8, rating: 4.7, shared: 4, sessions: 6 },
      reviews: [
        { name: "Kavindu Perera", avatar: "https://i.pravatar.cc/150?u=kavindu", rating: 5, text: "Great vector tricks and pen tool guidance!" },
        { name: "Dilini Rathnayaka", avatar: "https://i.pravatar.cc/150?u=dilini", rating: 4, text: "Very friendly and well-prepared with practice files." }
      ]
    },
    {
      id: "dilini",
      name: "Dilini Rathnayaka",
      avatar: "https://i.pravatar.cc/150?u=dilini",
      role: "UoM Student",
      tagline: "Linguistics & IT Undergraduate · Communication & Language Coach",
      university: "University of Moratuwa · IT & Languages",
      location: "Sri Lanka",
      verified: true,
      rating: 4.9,
      reviewsCount: 92,
      bio: "Linguistics enthusiast and communication coach. Let's speak fluently and master languages together.",
      teachSkills: [
        { name: "English", level: "Advanced", category: "Language" },
        { name: "Sinhala", level: "Advanced", category: "Language" }
      ],
      learnSkills: [
        { name: "Japanese", category: "Language" },
        { name: "Communication", category: "Lifestyle" }
      ],
      availabilityType: "Any Time",
      availabilityDays: "Flexible schedule · Online",
      stats: { exchanges: 22, rating: 4.9, shared: 5, sessions: 18 },
      reviews: [
        { name: "Sasindu Wijesinghe", avatar: "https://i.pravatar.cc/150?u=sasindu", rating: 5, text: "Improved my spoken English so much before my internship interviews!" },
        { name: "Nimesha Silva", avatar: "https://i.pravatar.cc/150?u=nimesha", rating: 5, text: "Incredible conversational sessions!" }
      ]
    },
    {
      id: "malith",
      name: "Malith Senanayake",
      avatar: "https://i.pravatar.cc/150?u=malith",
      role: "Software Engineering Student",
      tagline: "UCSC Software Engineering Student · Full-Stack React & Node",
      university: "University of Colombo · UCSC",
      location: "Sri Lanka",
      verified: true,
      rating: 4.8,
      reviewsCount: 45,
      bio: "Full stack web developer and React practitioner. Looking to trade frontend know-how for product design.",
      teachSkills: [
        { name: "React", level: "Advanced", category: "Tech" },
        { name: "Web Development", level: "Advanced", category: "Tech" }
      ],
      learnSkills: [
        { name: "UI/UX Design", category: "Design" },
        { name: "Graphic Design", category: "Design" }
      ],
      availabilityType: "Weekends",
      availabilityDays: "Saturdays · 10AM - 4PM",
      stats: { exchanges: 10, rating: 4.8, shared: 5, sessions: 7 },
      reviews: [
        { name: "Kavindu Perera", avatar: "https://i.pravatar.cc/150?u=kavindu", rating: 5, text: "React hooks and state management made super intuitive!" }
      ]
    }
  ]
};
