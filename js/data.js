// Portfolio Data
const portfolioData = {
  hero: {
    name: "Nainaiu Rakhaine",
    role: "Embedded systems engineer · PhD student at UNT",
    tagline: "Hardware · Firmware · On-device AI",
    headline: "Hardware, firmware and on-device AI, from schematic to working device",
    summary: "I design PCBs, write firmware and fit machine learning onto low-power microcontrollers, across robotics, IoT and wearables. I'm a PhD student in Computer Science and Engineering at the University of North Texas, researching digital health.",
    image: "assets/images/me.png",
    academicCvUrl: "https://drive.google.com/file/d/1ikAex_odO75MeP2dYGRD7N0IP76JqhAZ/view",
    tabularCvUrl: "https://drive.google.com/file/d/1SkMiEn_hiyiDJmSUfWdsd_bt1iRRneUO/view",
    socials: [
      { platform: "GitHub", icon: "github", url: "https://github.com/nainaiurk" },
      { platform: "LinkedIn", icon: "linkedin", url: "https://www.linkedin.com/in/nainaiu-rakhaine" },
      { platform: "Google Scholar", icon: "scholar", url: "https://scholar.google.com/citations?user=U_HtJbQAAAAJ&hl=en" }
    ],
    terminal: [
      { cmd: "whoami", out: "Nainaiu Rakhaine, embedded systems engineer" },
      { cmd: "cat focus", out: "PCB design · firmware · RTOS · on-device AI" },
      { cmd: "cat research", out: "cardiovascular measurement, digital health · UNT" },
      { cmd: "./probe --bus spi0 --decode" }
    ],
  },
  introduction: {
    title: "About",
    paragraphs: [
      "I design PCBs, write firmware on bare metal, FreeRTOS and Zephyr, and fit machine learning onto microcontrollers. I've built control electronics for an autonomous electric vehicle and an underwater robot, written PCB and PCBA design guides for JLCPCB, and contribute to Zephyr RTOS.",
      "My current PhD research at UNT is in digital health: embedded hardware and software with AI for cardiovascular measurement."
    ]
  },
  expertiseAreas: [
    {
      icon: "cpu",
      label: "Embedded systems & IoT",
      description: "Custom boards around ESP32, STM32 and nRF52, with firmware, wireless links and reliable data logging"
    },
    {
      icon: "bot",
      label: "Robotics",
      description: "Control electronics and firmware for autonomous ground and underwater vehicles"
    },
    {
      icon: "activity",
      label: "TinyML & edge AI",
      description: "Training and deploying small models on microcontrollers under tight memory and power budgets"
    }
  ],
  experience: [
    {
      role: "Research Assistant",
      organization: "Health Embedded AI Lab, University of North Texas",
      organizationLink: "https://www.unt.edu/",
      logo: "assets/images/unt_logo.png",
      period: "Aug 2026 - Present",
      location: "Denton, Texas",
      highlights: [
        "Embedded hardware and software with on-device AI for cardiovascular measurement in digital health research."
      ]
    },
    {
      role: "Electronics Engineer",
      organization: "JLCPCB",
      organizationLink: "https://jlcpcb.com",
      logo: "assets/images/jlcpcb_logo.png",
      period: "Sep 2025 - Jul 2026",
      location: "Remote",
      highlights: [
        "Author detailed design guides spanning advanced PCB layout, PCBA, and SMT workflows.",
        "Collaborate with engineer teams to validate reference designs prior to publication for engineering audiences."
      ]
    },
    {
      role: "Research Assistant",
      organization: "Embedded Systems Lab, SUST",
      logo: "assets/images/sust_logo.png",
      period: "Jul 2023 - Jun 2026",
      location: "Sylhet, Bangladesh",
      supervisor: "Assoc. Prof. Dr. Md Rashedujjaman",
      professorLink: "https://www.sust.edu/departments/eee/faculty/mrased-eee@sust.edu",
      highlights: [
        "Engineered a custom ESP32-S3 data logger adopted across ongoing research projects and student training cohorts.",
        "Integrated low-power MQTT communication into an IoT-enabled P10 notice board to streamline campus messaging."
      ]
    },
    {
      role: "Research Assistant",
      organization: "Sustainable Energy & IoT Group, SUST",
      logo: "assets/images/sust_logo.png",
      period: "Jun 2022 - Jun 2026",
      location: "Sylhet, Bangladesh",
      supervisor: "Asst. Prof. Arif Ahammad",
      professorLink: "https://www.sust.edu/departments/eee/faculty/arif-eee@sust.edu",
      highlights: [
        "Built a multimodal biometric attendance platform (face + fingerprint) deployed at university events for secure access control.",
        "Developed a hybrid solar-wind IoT monitoring node with efficient telemetry for off-grid environmental sensing."
      ]
    },
    {
      role: "Research Assistant",
      organization: "Autonomous Vehicle Research Group, SUST",
      logo: "assets/images/sust_logo.png",
      period: "Jul 2024 - 2025",
      location: "Sylhet, Bangladesh",
      supervisor: "Prof. Dr. Mohammad Shahidur Rahman",
      professorLink: "https://www.sust.edu/departments/cse/faculty/rahmanms@sust.edu",
      highlights: [
        "Delivered sensor-integration and control modules that enabled reliable two-passenger autonomous operation.",
        "Coordinated embedded software validation across perception, actuation, and safety subsystems to meet research milestones."
      ]
    }
  ],
  education: [
    {
      degree: "Ph.D. in Computer Science and Engineering",
      institution: "University of North Texas",
      duration: "Aug 2026 – Present",
      description: "Embedded systems and AI for digital health, focused on cardiovascular measurement",
      institutionUrl: "https://www.unt.edu/",
      location: "Denton, Texas",
      logo: "assets/images/unt_logo.png"
    },
    {
      degree: "B.Sc. Engineering in Electrical and Electronic Engineering",
      institution: "Shahjalal University of Science and Technology",
      duration: "2020 – 2025",
      description: "Digital electronics, digital signal processing, VLSI, embedded systems, robotics",
      institutionUrl: "https://www.sust.edu/",
      location: "Sylhet, Bangladesh",
      logo: "assets/images/sust_logo.png"
    }
  ],
  openSource: [
    {
      name: "Zephyr RTOS",
      role: "Driver author · in review",
      description: "Upstream sensor driver for the MAX30003, a single-lead ECG analog front end, so Zephyr applications can read ECG data from it directly.",
      url: "https://github.com/zephyrproject-rtos/zephyr/pull/126489",
      linkLabel: "Pull request #126489"
    },
    {
      name: "ESP32MultiWiFiProvision",
      role: "Author",
      description: "Arduino and PlatformIO library for multi-network Wi-Fi provisioning with a captive portal and connection priority logic.",
      url: "https://github.com/nainaiurk/ESP32MultiWiFiProvision",
      linkLabel: "Repository",
      extraUrl: "https://registry.platformio.org/libraries/nainaiurk/ESP32MultiWiFiProvision",
      extraLabel: "PlatformIO registry"
    }
  ],
  skills: {
    "Frameworks & SDKs": [
      { label: "ESP-IDF" },
      { label: "nRF Connect SDK (NCS)" },
      { label: "Arduino" }
    ],
    "Embedded Development Tools": [
      { label: "PlatformIO", level: 0.85 },
      { label: "STM32CubeIDE", level: 0.8 },
      { label: "Arduino IDE", level: 0.9 },
      { label: "OpenOCD" }
    ],
    "Microcontrollers & Microprocessors": [
      { label: "ESP32", level: 0.88 },
      { label: "STM32", level: 0.85 },
      { label: "nRF52", level: 0.8 },
      { label: "Raspberry Pi Pico", level: 0.75 },
      { label: "Raspberry Pi", level: 0.75 },
      { label: "Jetson Nano", level: 0.75 }
    ],
    "RTOS & Embedded ML": [
      { label: "FreeRTOS", level: 1.0 },
      { label: "Zephyr RTOS", level: 0.7 },
      { label: "TensorFlow Lite", level: 0.8 }
    ],
    "IoT & Communication Protocols": [
      { label: "MQTT", level: 0.85 },
      { label: "LoRa", level: 0.75 },
      { label: "BLE", level: 0.8 },
      { label: "Wi-Fi", level: 0.88 },
      { label: "GSM", level: 0.7 }
    ],
    "Programming Languages": [
      { label: "C/C++", level: 0.9 },
      { label: "Python", level: 0.85 },
      { label: "MATLAB", level: 0.75 }
    ],
    "PCB Design & CAD Tools": [
      { label: "KiCad" },
      { label: "EasyEDA", level: 0.85 },
      { label: "Altium Designer", level: 0.75 },
      { label: "AutoCAD", level: 0.7 },
      { label: "FreeCAD", level: 0.65 }
    ],
    "Simulation & Analysis": [
      { label: "LTspice", level: 0.8 },
      { label: "Proteus", level: 0.75 },
      { label: "MATLAB Simulink", level: 0.7 }
    ],
    "Currently Learning": [
      { label: "FPGA", level: 0.4 },
      { label: "Rust", level: 0.3 }
    ]
  },
  projects: [
    {
      title: "AUV (Autonomous Underwater Vehicle)",
      subtitle: "Control PCB and firmware for 8 thrusters, SAUVC 2025",
      remark: "Completed",
      imageUrl: "https://lh3.googleusercontent.com/d/17k_B7jW6sctCruOGskNbcYMYGdAdsqpm",
      documentationUrl: "https://github.com/Ad-Deen/AUV-project-Electrical-stack",
      images: [
        "https://lh3.googleusercontent.com/d/17k_B7jW6sctCruOGskNbcYMYGdAdsqpm",
        "https://lh3.googleusercontent.com/d/1FuWzrOLVWYtVcoJjFEg_Kw4FBJvW3u_G",
        "https://lh3.googleusercontent.com/d/1HlGPrJG3P5sizZBM3YmeaM9inzvVub3h",
        "https://lh3.googleusercontent.com/d/1GUvDSb_55nnX11drmnzO5WQ1tFtm07T5"
      ],
      description: "Designed the embedded control system (custom PCB and firmware) integrating IMU, pressure sensor, and 8 ESC-controlled thrusters for autonomous underwater navigation.",
      achievements: [
        "Selected for the Singapore AUV Challenge (SAUVC 2025), representing Bangladesh among 25+ countries",
        "Designed depth-rated control electronics and integrated acoustic positioning"
      ],
      videoUrl: "https://youtube.com/shorts/epUpgJY6oB0?feature=share",
      contest: "SAUVC 2025",
      otherLinks: [
        "https://github.com/Ad-Deen/AUV-project-mechanical_design",
        "https://github.com/Ad-Deen/AUV-project-Simulation-Stack"
      ]
    },
    {
      title: "ESP32 Multi-WiFi Provision Library",
      subtitle: "Arduino and PlatformIO library for multi-network provisioning",
      remark: "Published",
      imageUrl: "https://raw.githubusercontent.com/nainaiurk/ESP32MultiWiFiProvision/main/docs/strongest.gif",
      images: [
        "https://raw.githubusercontent.com/nainaiurk/ESP32MultiWiFiProvision/main/docs/add_new_wifi.gif",
        "https://raw.githubusercontent.com/nainaiurk/ESP32MultiWiFiProvision/main/docs/specific_wifi_connect.gif",
        "https://raw.githubusercontent.com/nainaiurk/ESP32MultiWiFiProvision/main/docs/strongest.gif",
        "https://raw.githubusercontent.com/nainaiurk/ESP32MultiWiFiProvision/main/docs/last_connected.gif"
      ],
      description: "Developed and published an Arduino/PlatformIO library enabling multi-network Wi-Fi provisioning with a captive portal and connection priority logic.",
      achievements: [
        "Enables multi-network Wi-Fi provisioning via a robust captive portal",
        "Integrates advanced connection priority logic (strongest signal, last connected)",
        "Published and available directly on the PlatformIO registry"
      ],
      documentationUrl: "https://github.com/nainaiurk/ESP32MultiWiFiProvision",
      otherLinks: [
        "https://registry.platformio.org/libraries/nainaiurk/ESP32MultiWiFiProvision"
      ]
    },
    {
      title: "TinyML Motor Fault Detection",
      subtitle: "On-device fault detection for induction motors, undergraduate thesis",
      remark: "Completed",
      imageUrl: "https://lh3.googleusercontent.com/d/1eEfWUCyVWYl83sLXorKyXWMe5lDpqyGy",
      description: "Developed a TinyML-based fault detection pipeline for induction motors, optimized for deployment on a low-power microcontroller. Focused on reliable sensing, feature extraction, and on-device inference under tight memory and latency constraints.",
      achievements: [
        "End-to-end pipeline: data acquisition → preprocessing → model training → MCU deployment",
        "Designed for low-power, real-time inference on resource-constrained hardware",
        "Validated fault detection performance using experimental motor datasets"
      ],
      images: [
        "https://lh3.googleusercontent.com/d/1MfwEhqXcGkv8yoKspk1zGndGX3oHRNQN",
        "https://lh3.googleusercontent.com/d/1lb3tzChgy2Bol8a9JjJoYYjopf_qin64",
        "https://lh3.googleusercontent.com/d/1vztjIjEvnLccaLxv_Fu8H5Sx7Lsh01E2",
        "https://lh3.googleusercontent.com/d/1eEfWUCyVWYl83sLXorKyXWMe5lDpqyGy",
        "https://lh3.googleusercontent.com/d/1VNlGQscIDSHFnICp2RD41z13uvmdGH20",
        "https://lh3.googleusercontent.com/d/1bzUBspAH-_S2GLodF9FIhI4RoBsC2YrY",
        "https://lh3.googleusercontent.com/d/1wMk0Z6ZLRNjG0cAGuRqb5J7_azQEGr1J"
      ],
      documentationUrl: "https://github.com/nainaiurk/Edge-AI-enabled-Induction-Motor-Fault-Detection-and-Prediction",
      videoUrl: "https://youtu.be/EIakxc4opfQ"
    },
    {
      title: "DataLogger Development Board",
      subtitle: "ESP32-S3 board with USB-C, LiPo charging and sensor headers",
      remark: "Completed",
      imageUrl: "https://lh3.googleusercontent.com/d/1ZLJ4FenmNw7xBQ2KcebhDvJ7IKtYkqLz",
      videoUrl: "https://youtu.be/jr4CWijJ-Eg",
      images: [
        "https://lh3.googleusercontent.com/d/1DHiWQ0QCrDt-Ip1dpCJ3VHyci0F2l0mB",
        "https://lh3.googleusercontent.com/d/1ZLJ4FenmNw7xBQ2KcebhDvJ7IKtYkqLz"
      ],
      description: "Designed a compact ESP32-S3 development board for low-power IoT nodes. Features USB-C power, multiple sensor headers, and an onboard LiPo charger.",
      achievements: [
        "Designed for University Embedded System Lab",
        "Now Used in Research Projects by Students",
        "Validated power sequencing and bootloader"
      ]
    },
    {
      title: "RFID Datalogger Device",
      subtitle: "Battery-powered RFID logger with on-device display",
      remark: "In progress",
      imageUrl: "https://lh3.googleusercontent.com/d/1-7Us-myc8hNuLPDaTPjbiEWB-XVdD4ET",
      images: [
        "https://lh3.googleusercontent.com/d/1auQpELNQ5b7MxcK8QNtPiTgQG-nd0JsT",
        "https://lh3.googleusercontent.com/d/1-7Us-myc8hNuLPDaTPjbiEWB-XVdD4ET",
        "https://lh3.googleusercontent.com/d/1IC8NHOKViZmuQGTWC2pE5LYqefyRKg8b"
      ],
      description: "Building a portable RFID data logger device with robust power management and a user-friendly display UI. Designed for battery-powered field operation, with focus on reliability, usability, and a product-ready form factor.",
      achievements: [
        "Portable form factor with battery-powered operation",
        "Power management features for longer runtime (charging/monitoring/sleep modes)",
        "On-device UI display for status, logging, and configuration",
        "Under process to launch in the market"
      ],
      videoUrl: "https://youtube.com/shorts/HcBPys85VPY?feature=share"
    },
    {
      title: "Mini PCB Drone",
      subtitle: "ESP32-S3 flight controller PCB with camera streaming",
      remark: "In progress",
      imageUrl: "https://lh3.googleusercontent.com/d/1ZGET_Cgg8Q7w8fFHS2KSjtu5pL10Ac0n",
      documentationUrl: "https://oshwlab.com/nainaiu.rakhaine/mini-cam-drone",
      images: [
        "https://lh3.googleusercontent.com/d/1boieIj2EkNbFG-5uBFEVUjis1tiTQ8Gz",
        "https://lh3.googleusercontent.com/d/1cqcf1fJZrZwjxElnVRS-_QppL9OGsEGn",
        "https://lh3.googleusercontent.com/d/1J9jYF3o0nD2_hkhAY40zN6QqzVbw2jH2",
      ],
      description: "Built a custom PCB drone around an ESP32-S3 and camera for low-latency video streaming and remote monitoring. Focused on lightweight design, reliable telemetry and low-latency video pipeline.",
      achievements: [
        "Featured as Star Project of the Open Source Hardware Lab (OSHWLAB)",
        "Open-sourced flight controller schematics"
      ]
    },
    {
      title: "Autonomous Electric Vehicle",
      subtitle: "ESP32 control PCB with a Jetson Nano vision link",
      remark: "Completed",
      imageUrl: "https://lh3.googleusercontent.com/d/1k6QtMApX3K8wAaliOeSCscVVR5ehiB6n",
      documentationUrl: "https://github.com/nainaiurk/Automama-EV-Control-Stack",
      videoUrl: "https://www.youtube.com/watch?v=2jCTuZDS7PI",
      images: [
        "https://lh3.googleusercontent.com/d/1k6QtMApX3K8wAaliOeSCscVVR5ehiB6n",
        "https://lh3.googleusercontent.com/d/1vb9D1axroIaMf7q5q0vsZ7SHxYiTHjPD",
        "https://lh3.googleusercontent.com/d/11ygSahfXGVf__1qsVFDAu-_vjGsb6nT5",
        "https://lh3.googleusercontent.com/d/1gQAg6bnJLNEdSI0JBB7AYJUDaEh2s0nf",
      ],
      description: "Led embedded development for AutoMAMA, Bangladesh's first student-built Level-2 autonomous EV; designed ESP32 control PCB and firmware for motor/steering actuation coordinated with Jetson Nano vision processing; architected inter-processor communication protocol; grew team from 3 to 10 members; validated over 50+ test hours.",
      achievements: [
        "Designed ESP32 control PCB and firmware for motor/steering actuation",
        "Architected inter-processor communication protocol with Jetson Nano",
        "Grew team from 3 to 10 members",
        "Validated over 50+ test hours"
      ]
    },
    {
      title: "Line Follower Robot",
      subtitle: "PID line following and maze solving with on-board UI",
      remark: "Completed",
      videoUrl: "https://youtube.com/shorts/rPUJ0Eg7dRk?feature=share",
      imageUrl: "https://lh3.googleusercontent.com/d/1El3XLctS9-nG9rraRLEJBJYZ8xDBIKwV",
      documentationUrl: "https://oshwlab.com/nainaiu.rakhaine/lfr_pcb",
      images: [
        "https://lh3.googleusercontent.com/d/1eACAu2jFt6TYSUsXyDWNbV61033YWj1E",
        "https://lh3.googleusercontent.com/d/1m6ch2CtWkzoFo8uAIpdbEsKIUQ6mz65Y",
        "https://lh3.googleusercontent.com/d/1El3XLctS9-nG9rraRLEJBJYZ8xDBIKwV",
        "https://lh3.googleusercontent.com/d/1pUzoBY_iNMhSWWmGliyEzNUFZJOnjkr4",
      ],
      description: "Line follower robot with multi-modal operation, PID-based high-speed line following and maze navigation. Includes an interactive display for on-the-fly mode selection and telemetry.",
      achievements: [
        "Developed high-speed PID control and maze navigation modes",
        "Interactive mode selection UI for runtime tuning"
      ],
      otherLinks: ["https://github.com/nainaiurk/InfiniteBot.git"]
    },
    {
      title: "LoRa Messenger",
      subtitle: "Long-range messaging device, nearly 5 km in field trials",
      remark: "Completed",
      imageUrl: "https://lh3.googleusercontent.com/d/1ZNiOikXJjXsQHgfMWLwObXjfePd-1bqE",
      documentationUrl: "https://github.com/nainaiurk/LoRa-Messenger",
      images: [
        "https://lh3.googleusercontent.com/d/1ZNiOikXJjXsQHgfMWLwObXjfePd-1bqE"
      ],
      description: "Implemented a secure long-range LoRa messaging device with a custom antenna, reaching nearly 5 km in field trials. Emphasized low cost and long battery life for remote IoT deployments.",
      achievements: [
        "Achieved nearly 5 km range with custom antenna",
        "Low-power firmware achieving 30+ day battery life"
      ],
      videoUrl: "https://youtube.com/shorts/KrtnybYSaJo?feature=share"
    },
    {
      title: "Interactive Display Board",
      subtitle: "ESP32 and P10 LED matrix with MQTT and OTA updates",
      remark: "In market",
      imageUrl: "https://lh3.googleusercontent.com/d/1LMHKhn9_kykl6dnVA2s4hDjtcp72xx6C",
      images: [
        "https://lh3.googleusercontent.com/d/1-p4XnGUPoDS9tEa9_qHmJrlshT7_M026",
        "https://lh3.googleusercontent.com/d/1LMHKhn9_kykl6dnVA2s4hDjtcp72xx6C"
      ],
      description: "Built an interactive display board using a P10 LED matrix and ESP32 firmware (FreeRTOS). Content can be controlled remotely from anywhere via MQTT. A backend database keeps all devices managed together for fleet monitoring and configuration. Includes OTA firmware upgrades for remote updates across deployed devices.",
      achievements: [
        "P10 LED matrix display integration with ESP32 firmware (FreeRTOS)",
        "Remote control and real-time updates via MQTT",
        "Device fleet management backed by a database (all devices kept together)",
        "OTA firmware upgrade support for any deployed device",
        "Already in the market: produced 20+ devices and sold 10+"
      ],
      documentationUrl: "https://drive.google.com/file/d/1Y1rUWQo_pO-cJoCFxbaiRE0e3I870iHl/view?usp=sharing"
    }
  ],
  publications: {
    peerReviewed: [
      {
        title: "A Scalable Modular Architecture for Multimodal Control of an Electric Vehicle Platform",
        authors: "N. Rakhaine, A. D. Mahbub, M. N. Baig, and M. S. Rahman",
        year: 2026,
        venue: "IEEE ICECTE 2026",
        link: "https://ieeexplore.ieee.org/document/11429293",
        type: "Conference",
        summary: "Presented a modular control architecture enabling multimodal vehicle operation with flexible sensor integration and real-time actuation."
      },
      {
        title: "Scalable Low Latency Cascaded EKF-based ROV Platform for Underwater Surveillance",
        authors: "A. D. Mahbub, N. Rakhaine, M. N. Baig, and M. S. Rahman",
        year: 2026,
        venue: "IEEE ICECTE 2026",
        link: "https://ieeexplore.ieee.org/document/11429321",
        type: "Conference",
        summary: "Designed a remotely operated underwater vehicle platform with distributed thruster control and real-time telemetry for marine surveillance applications."
      },
      {
        title: "A Comparative Analysis of Power Consumption and Security Features in LoRa and LoRaWAN Messaging Devices",
        authors: "N. Rakhaine, I. Ahmed, and T. Islam",
        year: 2024,
        venue: "ICAEEE 2024",
        link: "https://ieeexplore.ieee.org/document/10561782",
        type: "Conference",
        summary: "Profiled the energy and cryptographic trade-offs of long-range IoT messaging platforms, guiding protocol selection for resilient field deployments."
      },
      {
        title: "Development of a Portable Dual-Verification Biometric Attendance System for Real-Time Monitoring",
        authors: "N. Rakhaine, A. Paul, and A. Ahammad",
        year: 2024,
        venue: "MIET 2024, Springer",
        link: "https://link.springer.com/chapter/10.1007/978-981-96-2721-9_41",
        type: "Conference",
        summary: "Implemented fingerprint and facial biometric fusion on an embedded edge device to deliver reliable, privacy-aware attendance tracking."
      },
      {
        title: "IoT-Driven Smart Workplace Ecosystem with RFID Security and Environmental Monitoring",
        authors: "I. Ahmed, N. Rakhaine, A.-D. Mahbub, B. Halder, M. R. Islam, and S. Mulk",
        year: 2024,
        venue: "IEEE PEEIACON 2024",
        link: "https://ieeexplore.ieee.org/document/10800453",
        type: "Conference",
        summary: "Architected a secure workplace IoT layer combining RFID access, environmental telemetry, and real-time analytics for industrial-grade monitoring."
      },
      {
        title: "A Comprehensive Android App-Based Solution for Automated Attendance and Management in Institutions Using IoT and TinyML",
        authors: "A. Paul, N. Rakhaine, N. J. Ohee, and A. Ahammad",
        year: 2023,
        venue: "ICICT4SD 2023",
        link: "https://ieeexplore.ieee.org/document/10303506",
        type: "Conference",
        summary: "Delivered an end-to-end ESP32-CAM and TinyML attendance pipeline with Flutter-based management tooling for secure, low-cost academic deployments."
      },
      {
        title: "Revolution in Campus Transportation: The Autonomous Electric Vehicle With Smart Features",
        authors: "A. Paul, N. Rakhaine, and A. Ahammad",
        year: 2023,
        venue: "IEEE ICPS 2023",
        link: "https://ieeexplore.ieee.org/document/10429029",
        type: "Conference",
        summary: "Engineered embedded control and perception subsystems for Bangladesh's first Level 2 autonomous campus vehicle, advancing smart mobility research."
      }
    ],
    additional: [
      {
        title: "MLPNN and Ensemble Learning Algorithm for Transmission Line Fault Classification",
        authors: "T. Rahman, T. Hasan, A. Ahammad, I. Ahmed, and N. Rakhaine",
        year: 2024,
        venue: "International Transactions on Electrical Energy Systems, Wiley",
        link: "https://onlinelibrary.wiley.com/doi/10.1155/etep/6114718",
        type: "Journal",
        summary: "Contributed to data collection, simulation, ML training, and writing the article."
      }
    ]
  },
  leadership: [,
    {
      title: "President, RoboSUST",
      organization: "University robotics club",
      logo: "assets/images/robosust_logo.jpg",
      titleUrl: "https://drive.google.com/file/d/1gCTBNZSm8fb7HOHJ3zn9KoBJc8fmNhnI/view?usp=sharing",
      period: "Mar 2023 – June 2025",
      location: "SUST, Sylhet",
      highlights: [
        "Led 60+ members to organize 4 national robotics workshops for 300+ students from 15 universities.",
        "Co-hosted the SUST Inter-University Robotics Competition (50+ teams) and organized an inter-university project showcase.",
        "Conducted 2 school outreach workshops teaching robotics to 100+ secondary students across Bangladesh.",
        "Mentored 3 teams to podium finishes including 1st place at Auto Grand Prix Tech Fest 2024."
      ]
    },
    {
      title: "Robotics & PCB Design Trainer",
      organization: "EasyEDA",
      logo: "assets/images/easyeda_logo.png",
      titleUrl: "https://www.facebook.com/share/19ue2ncwcx/?mibextid=wwXIfr",
      period: "Apr 2023 - Sep 2024",
      location: "Bangladesh",
      highlights: [
        "As a certified EasyEDA trainer, trained 200+ students in advanced PCB design through a 3-day national workshop series in collaboration with EasyEDA."
      ]
    },
    {
      title: "Chair of Robotics and Automation Society",
      organization: "IEEE SUST Student Branch",
      logo: "assets/images/ieee.png",
      period: "2024 - 2025",
      location: "SUST, Sylhet",
      titleUrl: "https://www.facebook.com/ieeesust/",
      highlights: [
        "Participated in and organized scientific and technical programs within IEEE SUST Student Branch."
      ]
    }
  ],
  awards: [,
    {
      title: "JRC Board Hackathon Winner",
      issuer: "JRC Board · IoT in Industry",
      date: "2023",
      highlights: "Winner (Team Lead), delivered an IoT-enabled energy monitoring system in 24 hours.",
      tags: ["Hackathon", "IoT", "Team Lead"],
      credentialUrl: "https://drive.google.com/file/d/1VQQ0TsFdYC3RF_0D8B1G0jAn9il1F5Vq/view?usp=sharing",
      thumbnailUrl: "https://lh3.googleusercontent.com/d/1VQQ0TsFdYC3RF_0D8B1G0jAn9il1F5Vq",
      fullImageUrl: "https://lh3.googleusercontent.com/d/1p8v8rcele-GdjlaiHHPnLFObI2LM56ub"
    },
    {
      title: "Line Follower Robot Contest",
      issuer: "National Robotics Competition",
      date: "2022",
      highlights: "2nd Runner-Up (Team Lead), advanced line following with maze navigation.",
      tags: ["Robotics", "Competition"],
      credentialUrl: "https://drive.google.com/file/d/1BaESfaLckYSf56R7Tm9bQM6ds1uCZ-cl/view?usp=sharing",
      thumbnailUrl: "https://lh3.googleusercontent.com/d/1VGx1PaYbVE2SbtOX2xAmT1_lNcz-zUGX",
      fullImageUrl: "https://lh3.googleusercontent.com/d/1BaESfaLckYSf56R7Tm9bQM6ds1uCZ-cl"
    },
    {
      title: "Singapore AUV Challenge",
      issuer: "International AUV Competition",
      date: "2025",
      highlights: "International Contest — represented Bangladesh among 25+ countries and 50+ teams.",
      tags: ["AUV", "International", "Bangladesh"],
      credentialUrl: "https://drive.google.com/file/d/1VffpiWSmewAvIgWV2Vii274kquTGDGDL/view?usp=sharing",
      thumbnailUrl: "https://lh3.googleusercontent.com/d/1oorc0d5DPN9cgbz0GB8UPj5ZZArnVSaI",
      fullImageUrl: "https://lh3.googleusercontent.com/d/1VffpiWSmewAvIgWV2Vii274kquTGDGDL"
    },
    {
      title: "AUV Startup Seed Funding",
      issuer: "University Innovation Hub",
      date: "2024",
      highlights: "Secured seed funding to launch an AUV startup, focusing on autonomous marine robotics commercialization.",
      tags: ["Entrepreneurship", "AUV"],
      credentialUrl: "https://drive.google.com/file/d/1VDerRfKn2Lv_-EjJHWTQApeAVrFQueO4/view?usp=sharing",
      thumbnailUrl: "https://lh3.googleusercontent.com/d/1VDerRfKn2Lv_-EjJHWTQApeAVrFQueO4",
      fullImageUrl: "https://lh3.googleusercontent.com/d/1VDerRfKn2Lv_-EjJHWTQApeAVrFQueO4"
    },
    {
      title: "TICI Training Certification",
      issuer: "TICI · A+ Grade",
      date: "2022",
      highlights: "21-day training in Electrical Equipment, Power Systems, and PLC — evaluated with an A+ grade.",
      tags: ["PLC", "Power Systems"],
      credentialUrl: "https://drive.google.com/file/d/1pem2_XwcNrlcdcxXVAJyJXv9a6wMokXP/view?usp=sharing",
      thumbnailUrl: "https://lh3.googleusercontent.com/d/1pem2_XwcNrlcdcxXVAJyJXv9a6wMokXP",
      fullImageUrl: "https://lh3.googleusercontent.com/d/1pem2_XwcNrlcdcxXVAJyJXv9a6wMokXP"
    },
    {
      title: "Ulkasemi IC Design Training",
      issuer: "Ulkasemi",
      date: "2024",
      highlights: "7-day training focused on analog design and IC mask layout best practices.",
      tags: ["Analog Design", "IC Layout"],
      credentialUrl: "https://drive.google.com/file/d/13BA9-XdVSMdbl22rjmcJl898YokNoTim/view?usp=sharing",
      thumbnailUrl: "https://lh3.googleusercontent.com/d/13BA9-XdVSMdbl22rjmcJl898YokNoTim",
      fullImageUrl: "https://lh3.googleusercontent.com/d/13BA9-XdVSMdbl22rjmcJl898YokNoTim"
    },
    {
      title: "Embedded Machine Learning",
      issuer: "Coursera",
      date: "2023",
      highlights: "Coursera Certification - built embedded ML workflows with Edge Impulse and neural networks for microcontrollers.",
      tags: ["Machine Learning", "TinyML"],
      credentialUrl: "https://drive.google.com/file/d/1FlPI5nLz1TGsV6VDjtCB_-xHmlOVqa3b/view?usp=sharing",
      thumbnailUrl: "https://lh3.googleusercontent.com/d/1FlPI5nLz1TGsV6VDjtCB_-xHmlOVqa3b",
      fullImageUrl: "https://lh3.googleusercontent.com/d/1FlPI5nLz1TGsV6VDjtCB_-xHmlOVqa3b"
    },
    {
      title: "EasyEDA Certified Instructor",
      issuer: "EasyEDA",
      date: "2024",
      highlights: "Certified Instructor - recognized for expertise in PCB design and electronics simulation instruction.",
      tags: ["PCB Design", "EDA Tools", "Instructor"],
      credentialUrl: "https://drive.google.com/file/d/1NCk7Grs0titd4fBLpcym99HJIdZSELRT/view?usp=sharing",
      thumbnailUrl: "https://lh3.googleusercontent.com/d/1NCk7Grs0titd4fBLpcym99HJIdZSELRT",
      fullImageUrl: "https://lh3.googleusercontent.com/d/1NCk7Grs0titd4fBLpcym99HJIdZSELRT"
    },

  ],
  publications: {
    peerReviewed: [
      {
        title: "A Scalable Modular Architecture for Multimodal Control of an Electric Vehicle Platform",
        authors: "N. Rakhaine, A. D. Mahbub, M. N. Baig, and M. S. Rahman",
        year: 2026,
        venue: "IEEE ICECTE 2026",
        link: "https://ieeexplore.ieee.org/document/11429293",
        type: "Conference",
        summary: "Presented a modular control architecture enabling multimodal vehicle operation with flexible sensor integration and real-time actuation."
      },
      {
        title: "Scalable Low Latency Cascaded EKF-based ROV Platform for Underwater Surveillance",
        authors: "A. D. Mahbub, N. Rakhaine, M. N. Baig, and M. S. Rahman",
        year: 2026,
        venue: "IEEE ICECTE 2026",
        link: "https://ieeexplore.ieee.org/document/11429321",
        type: "Conference",
        summary: "Designed a remotely operated underwater vehicle platform with distributed thruster control and real-time telemetry for marine surveillance applications."
      },
      {
        title: "A Comparative Analysis of Power Consumption and Security Features in LoRa and LoRaWAN Messaging Devices",
        authors: "N. Rakhaine, I. Ahmed, and T. Islam",
        year: 2024,
        venue: "ICAEEE 2024",
        link: "https://ieeexplore.ieee.org/document/10561782",
        type: "Conference",
        summary: "Profiled the energy and cryptographic trade-offs of long-range IoT messaging platforms, guiding protocol selection for resilient field deployments."
      },
      {
        title: "Development of a Portable Dual-Verification Biometric Attendance System for Real-Time Monitoring",
        authors: "N. Rakhaine, A. Paul, and A. Ahammad",
        year: 2024,
        venue: "MIET 2024, Springer",
        link: "https://link.springer.com/chapter/10.1007/978-981-96-2721-9_41",
        type: "Conference",
        summary: "Implemented fingerprint and facial biometric fusion on an embedded edge device to deliver reliable, privacy-aware attendance tracking."
      },
      {
        title: "IoT-Driven Smart Workplace Ecosystem with RFID Security and Environmental Monitoring",
        authors: "I. Ahmed, N. Rakhaine, A.-D. Mahbub, B. Halder, M. R. Islam, and S. Mulk",
        year: 2024,
        venue: "IEEE PEEIACON 2024",
        link: "https://ieeexplore.ieee.org/document/10800453",
        type: "Conference",
        summary: "Architected a secure workplace IoT layer combining RFID access, environmental telemetry, and real-time analytics for industrial-grade monitoring."
      },
      {
        title: "A Comprehensive Android App-Based Solution for Automated Attendance and Management in Institutions Using IoT and TinyML",
        authors: "A. Paul, N. Rakhaine, N. J. Ohee, and A. Ahammad",
        year: 2023,
        venue: "ICICT4SD 2023",
        link: "https://ieeexplore.ieee.org/document/10303506",
        type: "Conference",
        summary: "Delivered an end-to-end ESP32-CAM and TinyML attendance pipeline with Flutter-based management tooling for secure, low-cost academic deployments."
      },
      {
        title: "Revolution in Campus Transportation: The Autonomous Electric Vehicle With Smart Features",
        authors: "A. Paul, N. Rakhaine, and A. Ahammad",
        year: 2023,
        venue: "IEEE ICPS 2023",
        link: "https://ieeexplore.ieee.org/document/10429029",
        type: "Conference",
        summary: "Engineered embedded control and perception subsystems for Bangladesh's first Level 2 autonomous campus vehicle, advancing smart mobility research."
      }
    ],
    additional: [
      {
        title: "MLPNN and Ensemble Learning Algorithm for Transmission Line Fault Classification",
        authors: "T. Rahman, T. Hasan, A. Ahammad, I. Ahmed, and N. Rakhaine",
        year: 2024,
        venue: "International Transactions on Electrical Energy Systems, Wiley",
        link: "https://onlinelibrary.wiley.com/doi/10.1155/etep/6114718",
        type: "Journal",
        summary: "Contributed to data collection, simulation, ML training, and writing the article."
      }
    ]
  },
  leadership: [
    {
      title: "President, RoboSUST",
      organization: "University robotics club",
      logo: "assets/images/robosust_logo.jpg",
      titleUrl: "https://drive.google.com/file/d/1gCTBNZSm8fb7HOHJ3zn9KoBJc8fmNhnI/view?usp=sharing",
      period: "Mar 2023 – June 2025",
      location: "SUST, Sylhet",
      highlights: [
        "Led 60+ members to organize 4 national robotics workshops for 300+ students from 15 universities.",
        "Co-hosted the SUST Inter-University Robotics Competition (50+ teams) and organized an inter-university project showcase.",
        "Conducted 2 school outreach workshops teaching robotics to 100+ secondary students across Bangladesh.",
        "Mentored 3 teams to podium finishes including 1st place at Auto Grand Prix Tech Fest 2024."
      ]
    },
    {
      title: "Robotics & PCB Design Trainer",
      organization: "EasyEDA",
      logo: "assets/images/easyeda_logo.png",
      titleUrl: "https://www.facebook.com/share/19ue2ncwcx/?mibextid=wwXIfr",
      period: "Apr 2023 - Sep 2024",
      location: "Bangladesh",
      highlights: [
        "As a certified EasyEDA trainer, trained 200+ students in advanced PCB design through a 3-day national workshop series in collaboration with EasyEDA."
      ]
    },
    {
      title: "Chair of Robotics and Automation Society",
      organization: "IEEE SUST Student Branch",
      logo: "assets/images/ieee.png",
      period: "2024 - 2025",
      location: "SUST, Sylhet",
      titleUrl: "https://www.facebook.com/ieeesust/",
      highlights: [
        "Participated in and organized scientific and technical programs within IEEE SUST Student Branch."
      ]
    }
  ],
  awards: [
    {
      title: "JRC Board Hackathon Winner",
      issuer: "JRC Board · IoT in Industry",
      date: "2023",
      highlights: "Winner (Team Lead), delivered an IoT-enabled energy monitoring system in 24 hours.",
      tags: ["Hackathon", "IoT", "Team Lead"],
      credentialUrl: "https://drive.google.com/file/d/1VQQ0TsFdYC3RF_0D8B1G0jAn9il1F5Vq/view?usp=sharing",
      thumbnailUrl: "https://lh3.googleusercontent.com/d/1VQQ0TsFdYC3RF_0D8B1G0jAn9il1F5Vq",
      fullImageUrl: "https://lh3.googleusercontent.com/d/1p8v8rcele-GdjlaiHHPnLFObI2LM56ub"
    },
    {
      title: "Line Follower Robot Contest",
      issuer: "National Robotics Competition",
      date: "2022",
      highlights: "2nd Runner-Up (Team Lead), advanced line following with maze navigation.",
      tags: ["Robotics", "Competition"],
      credentialUrl: "https://drive.google.com/file/d/1BaESfaLckYSf56R7Tm9bQM6ds1uCZ-cl/view?usp=sharing",
      thumbnailUrl: "https://lh3.googleusercontent.com/d/1VGx1PaYbVE2SbtOX2xAmT1_lNcz-zUGX",
      fullImageUrl: "https://lh3.googleusercontent.com/d/1BaESfaLckYSf56R7Tm9bQM6ds1uCZ-cl"
    },
    {
      title: "Singapore AUV Challenge",
      issuer: "International AUV Competition",
      date: "2025",
      highlights: "International Contest — represented Bangladesh among 25+ countries and 50+ teams.",
      tags: ["AUV", "International", "Bangladesh"],
      credentialUrl: "https://drive.google.com/file/d/1VffpiWSmewAvIgWV2Vii274kquTGDGDL/view?usp=sharing",
      thumbnailUrl: "https://lh3.googleusercontent.com/d/1oorc0d5DPN9cgbz0GB8UPj5ZZArnVSaI",
      fullImageUrl: "https://lh3.googleusercontent.com/d/1VffpiWSmewAvIgWV2Vii274kquTGDGDL"
    },
    {
      title: "AUV Startup Seed Funding",
      issuer: "University Innovation Hub",
      date: "2024",
      highlights: "Secured seed funding to launch an AUV startup, focusing on autonomous marine robotics commercialization.",
      tags: ["Entrepreneurship", "AUV"],
      credentialUrl: "https://drive.google.com/file/d/1VDerRfKn2Lv_-EjJHWTQApeAVrFQueO4/view?usp=sharing",
      thumbnailUrl: "https://lh3.googleusercontent.com/d/1VDerRfKn2Lv_-EjJHWTQApeAVrFQueO4",
      fullImageUrl: "https://lh3.googleusercontent.com/d/1VDerRfKn2Lv_-EjJHWTQApeAVrFQueO4"
    },
    {
      title: "TICI Training Certification",
      issuer: "TICI · A+ Grade",
      date: "2022",
      highlights: "21-day training in Electrical Equipment, Power Systems, and PLC — evaluated with an A+ grade.",
      tags: ["PLC", "Power Systems"],
      credentialUrl: "https://drive.google.com/file/d/1pem2_XwcNrlcdcxXVAJyJXv9a6wMokXP/view?usp=sharing",
      thumbnailUrl: "https://lh3.googleusercontent.com/d/1pem2_XwcNrlcdcxXVAJyJXv9a6wMokXP",
      fullImageUrl: "https://lh3.googleusercontent.com/d/1pem2_XwcNrlcdcxXVAJyJXv9a6wMokXP"
    },
    {
      title: "Ulkasemi IC Design Training",
      issuer: "Ulkasemi",
      date: "2024",
      highlights: "7-day training focused on analog design and IC mask layout best practices.",
      tags: ["Analog Design", "IC Layout"],
      credentialUrl: "https://drive.google.com/file/d/13BA9-XdVSMdbl22rjmcJl898YokNoTim/view?usp=sharing",
      thumbnailUrl: "https://lh3.googleusercontent.com/d/13BA9-XdVSMdbl22rjmcJl898YokNoTim",
      fullImageUrl: "https://lh3.googleusercontent.com/d/13BA9-XdVSMdbl22rjmcJl898YokNoTim"
    },
    {
      title: "Embedded Machine Learning",
      issuer: "Coursera",
      date: "2023",
      highlights: "Coursera Certification - built embedded ML workflows with Edge Impulse and neural networks for microcontrollers.",
      tags: ["Machine Learning", "TinyML"],
      credentialUrl: "https://drive.google.com/file/d/1FlPI5nLz1TGsV6VDjtCB_-xHmlOVqa3b/view?usp=sharing",
      thumbnailUrl: "https://lh3.googleusercontent.com/d/1FlPI5nLz1TGsV6VDjtCB_-xHmlOVqa3b",
      fullImageUrl: "https://lh3.googleusercontent.com/d/1FlPI5nLz1TGsV6VDjtCB_-xHmlOVqa3b"
    },
    {
      title: "EasyEDA Certified Instructor",
      issuer: "EasyEDA",
      date: "2024",
      highlights: "Certified Instructor - recognized for expertise in PCB design and electronics simulation instruction.",
      tags: ["PCB Design", "EDA Tools", "Instructor"],
      credentialUrl: "https://drive.google.com/file/d/1NCk7Grs0titd4fBLpcym99HJIdZSELRT/view?usp=sharing",
      thumbnailUrl: "https://lh3.googleusercontent.com/d/1NCk7Grs0titd4fBLpcym99HJIdZSELRT",
      fullImageUrl: "https://lh3.googleusercontent.com/d/1NCk7Grs0titd4fBLpcym99HJIdZSELRT"
    },
    {
      title: "Mobile App Development(Cross Platform)",
      issuer: "ICT Division, Ministry of Post, Bangladesh",
      date: "2022",
      highlights: "Certified Mobile App Developer - developed cross-platform mobile applications using Flutter framework and managed database using Firebase.",
      tags: ["Flutter", "Cross Platform App", "Android, Web App", "Chat App Project"],
      credentialUrl: "https://drive.google.com/file/d/19FfH9TEQDirdk7zxo9-PeDSwjGMOpKS8/view?usp=sharing",
      thumbnailUrl: "https://lh3.googleusercontent.com/d/19FfH9TEQDirdk7zxo9-PeDSwjGMOpKS8",
      fullImageUrl: "https://lh3.googleusercontent.com/d/19FfH9TEQDirdk7zxo9-PeDSwjGMOpKS8"
    }
  ],
  contact: {
    email: "nainaiu.rakhaine@gmail.com",
    whatsapp: "nai2urk",
    whatsappUrl: "https://wa.me/nai2urk",
    wechat: "wxid_57x0nku7hbpn22",
    linkedin: "https://www.linkedin.com/in/nainaiu-rakhaine/",
    location: "Denton, Texas"
  }
};
