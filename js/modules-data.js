/**
 * WelcomePlace - Learning Modules & Template Data Structure
 * Contains Modules 1–4:
 *  - Module 1: Introduction to Computers & Mouse Basics (mod_mouse)
 *  - Module 2: Internet Browsing, Downloads & Email Safety (mod_internet)
 *  - Module 3: Introduction to Email (mod_email)
 *  - Module 4: Introduction to Microsoft Word (mod_word)
 */

const MODULES_DATA = [
  {
    id: 'mod_mouse',
    code: 'MOD01_MOUSE',
    title: 'Introduction to Computers & Mouse Basics',
    subtitle: 'First confident steps: computer parts, comfortable grip, and 6 core mouse actions',
    icon: '🖱️',
    badge: 'Module 1 • Beginner',
    tags: ['Computer Parts', 'Mouse Basics', 'Comfort Grip', 'Clicks & Scroll'],

    presentationMeta: {
      pptxUrl: 'media/docs/Introduction_to_Computers_and_Mouse_Basics.pptx',
      pptxLabel: 'Introduction to Computers & Mouse Basics (.PPTX, 12 Slides)',
      pdfUrl: 'media/docs/Computer_Basics_Mouse_Mastery.pdf',
      pdfLabel: 'Computer Basics & Mouse Mastery — Visual Primer (.PDF, 15 Slides)',
      pdfPages: 15
    },

    // ==========================================
    // 1. PRESENTATION (15 Visual Slides from Computer_Basics_Mouse_Mastery.pdf)
    // ==========================================
    presentation: [
      {
        slideNumber: 1,
        image: 'media/slides/slide-01.png',
        title: 'Computer Basics & Mouse Mastery',
        speech: 'Slide 1: Computer Basics and Mouse Mastery. A visual primer for first-time users. Unit 1: Hardware and Peripherals.'
      },
      {
        slideNumber: 2,
        image: 'media/slides/slide-02.png',
        title: '3 Rules for Stress-Free Learning',
        speech: 'Slide 2: 3 Rules for Stress-Free Learning. Zero Fear: you cannot break the computer. Light Touch: soft, relaxed finger taps are enough. Your Own Pace: mistakes are welcome here.'
      },
      {
        slideNumber: 3,
        image: 'media/slides/slide-03.png',
        title: 'The Anatomy of a Computer Desk',
        speech: 'Slide 3: The Anatomy of a Computer Desk. 1, Monitor or Screen. 2, The System Unit. 3, Keyboard. 4, Mouse.'
      },
      {
        slideNumber: 4,
        image: 'media/slides/slide-04.png',
        title: 'Identifying Your System Unit',
        speech: 'Slide 4: Identifying Your System Unit. The computer brain comes in many shapes and sizes: Tower PC, Desktop PC, Slim Mini-Tower, Mini PC, All-in-One, and Laptop.'
      },
      {
        slideNumber: 5,
        image: 'media/slides/slide-05.png',
        title: 'The Cable & Port Translator',
        speech: 'Slide 5: The Cable and Port Translator. Power button wakes the computer. USB Type-A connects mouse, keyboard, and flash drives. HDMI carries video and sound. Power cable supplies electricity. Audio jack plugs in earphones.'
      },
      {
        slideNumber: 6,
        image: 'media/slides/slide-06.png',
        title: 'Anatomy of the Mouse',
        speech: 'Slide 6: Anatomy of the Mouse. Left Button in green is your main tool for 90 percent of daily actions. Scroll Wheel rolls pages up and down. Right Button in orange opens helpful menus.'
      },
      {
        slideNumber: 7,
        image: 'media/slides/slide-07.png',
        title: 'How to Hold the Mouse (DO vs. DON\'T)',
        speech: 'Slide 7: How to Hold the Mouse. A relaxed hand prevents wrist pain. Do rest your palm gently and slide using your forearm. Do not bend your wrist backward, squeeze tightly, or lift the mouse.'
      },
      {
        slideNumber: 8,
        image: 'media/slides/slide-08.png',
        title: 'The Cursor Decoder Ring',
        speech: 'Slide 8: The Cursor Decoder Ring. Standard Pointer selects items. Web Hand opens internet links. Text Cursor lets you begin typing. Working Wheel means please wait while the computer thinks.'
      },
      {
        slideNumber: 9,
        image: 'media/slides/slide-09.png',
        title: 'Action 1: Point & Hover',
        speech: 'Slide 9: Action 1, Point and Hover. Slide the mouse flat without clicking until the arrow touches an icon. A helpful text tooltip appears.'
      },
      {
        slideNumber: 10,
        image: 'media/slides/slide-10.png',
        title: 'Action 2: The Single Left Click',
        speech: 'Slide 10: Action 2, The Single Left Click. Tap the green left button once crisply with your index finger and release to select a file or click a link.'
      },
      {
        slideNumber: 11,
        image: 'media/slides/slide-11.png',
        title: 'Action 3: The Double Click',
        speech: 'Slide 11: Action 3, The Double Click. Keep the mouse completely frozen on the desk and tap the left button twice very quickly to open programs and folders.'
      },
      {
        slideNumber: 12,
        image: 'media/slides/slide-12.png',
        title: 'Action 4: The Right Click',
        speech: 'Slide 12: Action 4, The Right Click. Tap the orange right button once with your middle finger to open the action menu with options like Copy, Paste, and Delete.'
      },
      {
        slideNumber: 13,
        image: 'media/slides/slide-13.png',
        title: 'Action 5: Drag & Drop',
        speech: 'Slide 13: Action 5, Drag and Drop. Step 1, press and hold the left button down. Step 2, slide across the pad while holding. Step 3, release to move files and items.'
      },
      {
        slideNumber: 14,
        image: 'media/slides/slide-14.png',
        title: 'Action 6: Scrolling',
        speech: 'Slide 14: Action 6, Scrolling. Roll the center wheel toward you or away from you with your finger to move long pages up and down without clicking.'
      },
      {
        slideNumber: 15,
        image: 'media/slides/slide-15.png',
        title: 'Master Visual Cheat Sheet',
        speech: 'Slide 15: Master Visual Cheat Sheet. Hover means Look. Single Left Click means Select. Double Click means Open. Single Right Click means Menu. Drag and Drop means Move.'
      }
    ],

    // ==========================================
    // 2. TEXT LESSON & ILLUSTRATED VISUAL PRIMER
    // ==========================================
    textLesson: {
      heading: 'Computer Basics & Mouse Mastery — Visual Primer & Study Guide',
      summary: 'Complete illustrated handbook based on "Computer Basics & Mouse Mastery" (15-page Visual Primer) and "Quick Review & Quiz". Learn desk hardware, connectors, ergonomic mouse grip, cursor shapes, and the 6 core mouse actions.',
      downloadUrl: 'media/docs/Computer_Basics_Mouse_Mastery.pdf',
      downloadLabel: 'Illustrated Visual Primer Handbook (.PDF, 11 MB, 15 Pages) — step-by-step diagrams & cheat sheet',
      reviewDocUrl: 'media/docs/Computer_Class_Review_and_Quiz.docx',
      sections: [
        {
          icon: '🛡️',
          subheading: '1. Three Rules for Stress-Free Learning',
          body: '• Zero Fear: You cannot break the computer by pressing a button or moving the mouse. Everything is safe.\n• Light Touch: Be gentle. Soft, relaxed finger taps are all the computer needs to understand you.\n• Your Own Pace: Mistakes are welcome here. Confidence grows with every minute of practice.'
        },
        {
          icon: '🖥️',
          subheading: '2. Anatomy of a Computer Desk & System Unit Types',
          body: 'Every workstation has four primary parts: (1) Monitor / Screen — displays text, windows, pictures, and programs; (2) System Unit (Tower / Brain) — performs computations and holds the Power button (comes in Tower PC, Desktop PC, Slim/Mini-Tower, Mini PC, All-in-One, or Laptop); (3) Keyboard — board of keys for typing names, words, numbers, and passwords; (4) Mouse — hand-held device that moves the on-screen arrow.'
        },
        {
          icon: '🔌',
          subheading: '3. The Cable & Port Translator',
          body: '• Power Button (⏻): Press once firmly to wake the computer or monitor.\n• USB Port (Type-A): Connects your mouse, keyboard, and USB flash drives (most common rectangular port).\n• HDMI / Video Cable: Carries high-definition video and sound from the System Unit to the Monitor.\n• Power Cable: Brings electricity safely from the wall outlet.\n• Audio Jack: Plugs in earphones or headphones to listen to videos and audio lessons.'
        },
        {
          icon: '🖱️',
          subheading: '4. Anatomy of the Mouse & Ergonomic Grip (DO vs. DON\'T)',
          body: '• Left Button (Green Dot): Used for 90% of daily actions (index finger rests here).\n• Scroll Wheel (Center): Rolls web pages and documents up and down.\n• Right Button (Orange Dot): Opens helpful hidden context menus (middle finger rests here).\n\n✅ DO: Rest palm gently over the curved body, slide using your forearm (not just wrist), keep index finger relaxed on the left button.\n❌ DON\'T: Never bend your wrist backward, squeeze tightly ("death grip"), or lift the mouse in the air to move it.'
        },
        {
          icon: '🔍',
          subheading: '5. The Cursor Decoder Ring (How the Arrow Talks to You)',
          body: '• Standard Pointer (White Arrow): "I am ready. Use me to click and select items."\n• The Web Hand (Pointing Finger): "You are hovering over an internet link! Single-click me to open the page."\n• The Text Cursor (I-Beam): "Click here, and you can begin typing words with your keyboard."\n• The Working Wheel (Spinning Circle): "The computer is thinking. Please wait a second before clicking again."'
        },
        {
          icon: '⚡',
          subheading: '6. The 6 Core Mouse Actions',
          body: '1. Point & Hover: Slide flat without pressing to reveal helpful tooltips.\n2. Single Left Click: One crisp tap on the left button (Green) to select a file or open a web link.\n3. Double Click: Freeze your hand on the desk and tap the left button twice very fast ("click-click!") to open folders & apps.\n4. Right Click: Tap the right button (Orange) once with your middle finger to open special options (Copy, Paste, Rename, Delete).\n5. Drag & Drop: Press & hold Left button -> Slide across desk -> Release to move files.\n6. Scrolling: Roll the center wheel toward you (down) or away from you (up) without clicking.'
        }
      ],
      cheatSheet: [
        { physical: 'Slide without clicking', name: 'Hover / Point', intent: 'Look — reveals tooltips & highlights items' },
        { physical: 'Green Dot (Tap Once)', name: 'Single Left Click', intent: 'Select — highlights an item or opens a web link' },
        { physical: 'Green Dot (Tap-Tap! Freeze hand)', name: 'Double Click', intent: 'Open — launches desktop programs, files & folders' },
        { physical: 'Orange Dot (Tap Once)', name: 'Single Right Click', intent: 'Menu — opens extra options (Copy, Paste, Rename)' },
        { physical: 'Hold Green Dot & Slide', name: 'Drag & Drop', intent: 'Move — picks up and drops an item to a new place' },
        { physical: 'Roll Center Wheel', name: 'Scroll Wheel', intent: 'Scroll — moves long pages up and down smoothly' }
      ]
    },

    // ==========================================
    // 3. VIDEO SLOT (Embedded MP4 Video Player)
    // ==========================================
    videoLesson: {
      title: 'Computers & Mouse Basics Video Walkthrough',
      duration: '4 min 12 sec',
      videoUrl: 'media/videos/Computers___Mouse_Basics.mp4',
      description: 'Comprehensive step-by-step video demonstration of computer desk hardware, correct mouse posture, clicking rhythm, and desktop navigation.',
      subtitlesAvailable: true
    },

    // ==========================================
    // 4. AUDIO SLOT (Audio Player / Pronunciation Slot)
    // ==========================================
    audioLesson: {
      title: 'Pronunciation & Audio Guidance: Computer & Mouse Vocabulary',
      duration: '1 min 45 sec',
      audioUrl: '',
      vocabulary: [
        { word: 'Monitor', phonetic: 'Mon-i-tor', meaning: 'The screen that displays pictures and text' },
        { word: 'Keyboard', phonetic: 'Key-board', meaning: 'Board of keys used to type letters and numbers' },
        { word: 'Mouse', phonetic: 'Mouse', meaning: 'Hand device that moves the pointer on screen' },
        { word: 'Cursor', phonetic: 'Cur-sor', meaning: 'The arrow on screen showing where you point' },
        { word: 'Left Click', phonetic: 'Left Click', meaning: 'One gentle tap with index finger to select' },
        { word: 'Double Click', phonetic: 'Dou-ble Click', meaning: 'Two fast taps without moving to open' },
        { word: 'Scroll Wheel', phonetic: 'Scroll Wheel', meaning: 'Center wheel rolled to move pages up and down' },
        { word: 'Drag and Drop', phonetic: 'Drag and Drop', meaning: 'Hold left button, slide, and release to move items' }
      ],
      transcription: 'Listen carefully: "Monitor", "Keyboard", "Mouse", "Tower", "Left Click", "Double Click", "Scroll Wheel", "Cursor". Practice repeating each word aloud.',
      speechPrompt: 'Welcome to Lesson 1. The monitor shows your screen. The mouse is your digital hand. Tap the left button once to select, and tap twice fast to open a file.'
    },

    // ==========================================
    // 5. STUDENT & LOGGED-IN USER MATERIALS (from media/)
    //    NOTE: Teacher-exclusive Lesson_Plan_and_Teaching_Script.docx is NEVER listed here.
    // ==========================================
    studentMaterials: [
      {
        id: 'mat_pptx',
        type: 'presentation',
        badge: 'PPTX Presentation • 12 Slides',
        icon: '📊',
        title: 'Introduction to Computers & Mouse Basics',
        description: 'Official classroom slide deck covering hardware, ergonomic grip, 4 core actions, and stress-free rules.',
        file: 'media/docs/Introduction_to_Computers_and_Mouse_Basics.pptx',
        size: '721 KB',
        previewTab: 'presentation',
        previewMode: 'deck'
      },
      {
        id: 'mat_pdf',
        type: 'pdf',
        badge: 'Visual Primer PDF • 15 Pages',
        icon: '📕',
        title: 'Computer Basics & Mouse Mastery Handbook',
        description: 'Full-color illustrated visual primer with cable translator, DO/DON\'T posture guide, cursor decoder & cheat sheet.',
        file: 'media/docs/Computer_Basics_Mouse_Mastery.pdf',
        size: '11 MB',
        previewTab: 'presentation',
        previewMode: 'pdf'
      },
      {
        id: 'mat_review_docx',
        type: 'docx',
        badge: 'Review & Quiz DOCX',
        icon: '📝',
        title: 'Computer Class Quick Review & Printable Quiz',
        description: 'Summary cheat-sheet of key terms plus the 6-question review worksheet for classroom or home practice.',
        file: 'media/docs/Computer_Class_Review_and_Quiz.docx',
        size: '1.2 MB',
        previewTab: 'text',
        previewMode: 'cheatsheet'
      },
      {
        id: 'mat_video',
        type: 'video',
        badge: 'MP4 Video • 4m 12s',
        icon: '🎬',
        title: 'Computers & Mouse Basics Walkthrough',
        description: 'Narrated step-by-step video demonstrating desk hardware, grip, clicking rhythm, and desktop navigation.',
        file: 'media/videos/Computers___Mouse_Basics.mp4',
        size: '26 MB',
        previewTab: 'video'
      }
    ],

    // ==========================================
    // 6. QUIZ (6 Questions from Official Review DOCX)
    // ==========================================
    quiz: {
      title: 'Module 1 Knowledge Check: Computer Parts & Mouse Basics',
      timeLimitMinutes: 10,
      questions: [
        {
          id: 'q1_monitor',
          type: 'radio',
          prompt: '1. Which part of the computer shows you pictures and text?',
          options: [
            { id: 'opt_1a', text: 'The Monitor (Screen)', icon: '🖥️', isCorrect: true },
            { id: 'opt_1b', text: 'The Mouse', icon: '🖱️', isCorrect: false },
            { id: 'opt_1c', text: 'The Keyboard', icon: '⌨️', isCorrect: false },
            { id: 'opt_1d', text: 'The Cables', icon: '🔌', isCorrect: false }
          ],
          explanation: 'The Monitor (Screen) displays everything you see: windows, text, images, and videos.'
        },
        {
          id: 'q2_keyboard',
          type: 'radio',
          prompt: '2. You want to type your name into the computer. What do you use?',
          options: [
            { id: 'opt_2a', text: 'The Monitor', icon: '🖥️', isCorrect: false },
            { id: 'opt_2b', text: 'The Keyboard', icon: '⌨️', isCorrect: true },
            { id: 'opt_2c', text: 'The Mouse Wheel', icon: '🔘', isCorrect: false },
            { id: 'opt_2d', text: 'The Power Button', icon: '⚡', isCorrect: false }
          ],
          explanation: 'The Keyboard is the board of keys used for typing letters, words, and numbers.'
        },
        {
          id: 'q3_doubleclick',
          type: 'radio',
          prompt: '3. How do you OPEN a game or folder on the desktop?',
          options: [
            { id: 'opt_3a', text: 'Double Click (Left click 2 times fast)', icon: '⚡', isCorrect: true },
            { id: 'opt_3b', text: 'Turn off the screen', icon: '🔌', isCorrect: false },
            { id: 'opt_3c', text: 'Press the space bar', icon: '␣', isCorrect: false },
            { id: 'opt_3d', text: 'Move mouse backward', icon: '🔄', isCorrect: false }
          ],
          explanation: 'Double-clicking the left button twice rapidly opens programs and folders.'
        },
        {
          id: 'q4_scrollwheel',
          type: 'radio',
          prompt: '4. What is the little wheel in the middle of the mouse used for?',
          options: [
            { id: 'opt_4a', text: 'To type numbers', icon: '🔢', isCorrect: false },
            { id: 'opt_4b', text: 'To scroll up and down a page', icon: '📜', isCorrect: true },
            { id: 'opt_4c', text: 'To shut down the computer', icon: '🛑', isCorrect: false },
            { id: 'opt_4d', text: 'To make the screen brighter', icon: '💡', isCorrect: false }
          ],
          explanation: 'The scroll wheel rolls long documents and web pages up and down smoothly.'
        },
        {
          id: 'q5_rightclick',
          type: 'radio',
          prompt: '5. Which button gives you extra options or a secret menu?',
          options: [
            { id: 'opt_5a', text: 'Right mouse button', icon: '👉', isCorrect: true },
            { id: 'opt_5b', text: 'Left mouse button', icon: '👈', isCorrect: false },
            { id: 'opt_5c', text: 'The screen edge', icon: '🔲', isCorrect: false },
            { id: 'opt_5d', text: 'Enter key', icon: '↵', isCorrect: false }
          ],
          explanation: 'Clicking the Right mouse button opens a context menu with actions like Copy, Rename, and Delete.'
        },
        {
          id: 'q6_dragdrop',
          type: 'radio',
          prompt: '6. To MOVE an icon from one side of the screen to another, you:',
          options: [
            { id: 'opt_6a', text: 'Hold the left button, drag it, and let go', icon: '📦', isCorrect: true },
            { id: 'opt_6b', text: 'Click once and walk away', icon: '🚶', isCorrect: false },
            { id: 'opt_6c', text: 'Unplug the mouse', icon: '🔌', isCorrect: false },
            { id: 'opt_6d', text: 'Turn the wheel fast', icon: '🔄', isCorrect: false }
          ],
          explanation: 'Drag and Drop means pressing and holding the left button down, sliding across the screen, and releasing.'
        }
      ]
    },

    // ==========================================
    // 7. TEACHER-EXCLUSIVE GUIDANCE & FULL VERBATIM SCRIPT
    //    (STRICTLY accessible ONLY to authenticated Teachers!)
    // ==========================================
    teacherNotes: {
      teacherExclusiveDoc: {
        title: 'Lesson Plan & Complete Teaching Script (.DOCX)',
        file: 'media/docs/Lesson_Plan_and_Teaching_Script.docx',
        size: '644 KB',
        badge: '🔒 Teacher Exclusive Document'
      },
      courseInfo: {
        audience: 'Adult newcomers, refugees, and seniors with beginner/zero digital and English literacy.',
        duration: '75–90 Minutes (approx. 35 mins guided demonstration / 45–50 mins interactive practice).',
        languageLevel: 'Plain, slow, supportive English (CLB 1–3 friendly) with physical modeling & projector cues.',
        equipment: 'Projector, Windows 10/11 PCs, standard optical mice, green & orange color-dot stickers, printed cheat-sheets.'
      },
      learningGoal: 'Ensure every learner can identify the 4 primary desk hardware components, adopt an ergonomic mouse posture, execute single and double clicks with correct rhythm, and move icons via drag & drop without fear or strain.',
      methodologyTips: [
        'The "Say - Show - Do - Check" Cycle: Never give verbal instruction without physically pointing and demonstrating on the projector screen first. Wait for all eyes, demonstrate twice, then instruct students to do it.',
        'Radical Patience & Zero Pressure: The neurological link between horizontal hand movement on a desk and vertical pointer movement on screen is unfamiliar for beginners. Never grab their mouse unless invited; guide verbally and point to their desk.',
        'The Color-Dot Technique: Place a small green sticker on the Left Mouse Button and an orange sticker on the Right Mouse Button. Refer to the "Green button" whenever language barriers arise.',
        'Mouse Sensitivity Calibration: Set Windows pointer speed to low or medium before class starts to prevent erratic jumping.'
      ],
      scriptBlocks: [
        {
          id: 'block1',
          title: 'Block 1: Welcome, Comfort Check & Environment Setup',
          duration: '10–12 Minutes',
          objective: 'Reduce performance anxiety, ensure ergonomic seating, and establish basic trust.',
          script: '"Good morning everyone! Welcome to our computer class! Please sit down and make yourself comfortable. Are your feet flat on the floor? Nobody can break the computer today. You cannot break it by pressing a button or moving the mouse. Everything is safe. We start from zero. In this room, mistakes are welcome! If you ever feel lost, confused, or stuck—just raise your hand and I will come to your desk with a smile."',
          teacherActions: [
            'Walk around the room and assist anyone whose monitor power is off.',
            'Ensure every chair and desk space allows free arm movement.'
          ]
        },
        {
          id: 'block2',
          title: 'Block 2: Computer Anatomy & Hardware Identification',
          duration: '15–18 Minutes',
          objective: 'Learn and pronounce 4 core physical parts; master ergonomic mouse grip.',
          script: '"A computer is made of 4 main tools: (1) Monitor / Screen — let us say it together: Mon-i-tor! (2) The Tower or System Unit — the brain with the Power button. (3) The Keyboard — used to type names, words, and passwords. (4) The Mouse — it looks like a little mouse with a tail! Rest your palm gently like holding an apple or egg. Index finger rests on the Green dot (left button), middle finger on the Orange dot (right button), wrist flat on the desk."',
          teacherActions: [
            'Walk row by row checking for the "death grip" (white knuckles). Remind gently: "Soft hand, like holding an egg."',
            'Verify index fingers sit on the Green left button, not hovering in air or on the scroll wheel.'
          ]
        },
        {
          id: 'block3',
          title: 'Block 3: The 4 Core Mouse Actions',
          duration: '20–25 Minutes',
          objective: 'Master Hover, Single Left Click, Double Click, and Drag & Drop.',
          script: 'Action 1 (Hover): "Slide flat on the mousepad; park over Recycle Bin without clicking—see the tooltip box!" • Action 2 (Left Click): "One gentle tap on the Green button—click!—and let go immediately." • Action 3 (Double Click — The Big Hurdle): "FREEZE your hand on the mousepad! Only your index finger taps: tap-tap, quick like a heartbeat! Click X in the top right to close." • Action 4 (Drag & Drop): "Think of picking up a cup of tea: Point -> Press Green & HOLD -> Slide across desk -> Lift finger to Drop!"',
          teacherActions: [
            'Watch for hand shaking during Double Click; remind students to keep their palm heavy and still.',
            'Remind students who run out of desk space: lift mouse, place back in center, and continue sliding.'
          ]
        },
        {
          id: 'block4',
          title: 'Block 4: Interactive Practice & Gamified Drills',
          duration: '25–30 Minutes',
          objective: 'Transition from theory to muscle memory through zero-stress games & MS Paint.',
          script: '"Now we are going to play some games to train our hands. Work at your own pace. There is no timer and no grade. If an exercise feels hard, do it three times. Raise your hand anytime you need help!"',
          teacherActions: [
            'Launch WelcomePlace Mouse Precision Lab or recommended browser drills below.',
            'If offline without browser tools, run the MS Paint 3-step circle & bucket-fill drill.'
          ]
        },
        {
          id: 'block5',
          title: 'Block 5: Wrap-Up, Q&A & Positive Reinforcement',
          duration: '10 Minutes',
          objective: 'Summarize learning, celebrate progress, and preview Lesson 2 (Keyboard).',
          script: '"Hands off the mouse and stretch your fingers! Look at what you accomplished today: Monitor, Keyboard, Mouse, Hover, Left Click, Double Click, and Drag & Drop! This is a huge milestone. Next class we will explore the Keyboard—how to type your name, Spacebar, and Backspace."',
          teacherActions: [
            'Lead group finger & wrist stretches.',
            'Administer the 6-question Module 1 Knowledge Check or distribute printed review sheets.'
          ]
        }
      ],
      practiceTracks: [
        { track: 'Built-In Lab', tool: 'WelcomePlace Mouse Precision Lab', skill: 'All 6 Core Mouse Skills (24 Levels)', focus: 'Zero-stress gamified drills offline' },
        { track: 'Online Track A', tool: 'PBCLibrary Mousercise', skill: 'Hover & Precise Pointing', focus: 'Moving inside small squares without clicking' },
        { track: 'Online Track B', tool: 'DigitalLearn.org', skill: 'Single & Double Clicking', focus: 'Target practice with real-time feedback' },
        { track: 'Online Track C', tool: 'JigsawPlanet / Solitaire', skill: 'Drag & Drop', focus: 'Holding click while maneuvering across screen' },
        { track: 'Offline Track', tool: 'MS Paint', skill: 'Complete Mouse Control', focus: 'Draw 5 circles, connect straight lines, Bucket fill colors' }
      ],
      classroomExercises: [
        'Block 1: Welcome & Comfort Check (10-12 min) - Seating ergonomics, screen check, overcoming the fear of breaking the computer.',
        'Block 2: Computer Anatomy & Hardware (15-18 min) - Identifying monitor, tower, keyboard, mouse, and power button.',
        'Block 3: The 4 Core Mouse Actions (20-25 min) - Move & hover, single left click, double click heartbeat rhythm, and drag & drop.',
        'Block 4: Interactive Practice & Drills (25-30 min) - Using the WelcomePlace Mouse Lab, Mousercise, and MS Paint offline drills.',
        'Block 5: Wrap-Up & Reinforcement (10 min) - Mini-quiz knowledge check, positive encouragement, previewing Keyboard essentials.'
      ],
      verbatimScriptHighlights: [
        {
          block: 'Block 1 - Welcome',
          quote: '"Nobody can break the computer today. You cannot break it by pressing a button or moving the mouse. Everything is safe. In this room, mistakes are welcome!"'
        },
        {
          block: 'Block 3 - Double Click Rhythm',
          quote: '"Keep the mouse completely still like a resting bird. Tap-tap, quick like a heartbeat! Do not lift the mouse off the desk."'
        },
        {
          block: 'Block 3 - Drag & Drop Metaphor',
          quote: '"Think of it like holding a cup of tea: Press down and hold, slide smoothly across the table, then let go."'
        }
      ]
    }
  },
  {
    id: 'mod_internet',
    code: 'MOD02_INTERNET',
    title: 'Internet Browsing, Downloads & Email Safety',
    subtitle: 'Master web browsers, smart Google searches, bookmarks, safe file downloads, and everyday email communication & scam defense.',
    icon: '🌐',
    badge: 'Module 2 • Beginner',
    tags: ['Web Browser', 'Search Skills', 'Downloads', 'Email Safety'],

    presentationMeta: {
      pptxUrl: 'media/docs/Internet_Browsing_Essential_Web_Skills.pptx',
      pptxLabel: 'Internet Browsing: Mastering Essential Web Skills (.PPTX, 24 Slides)',
      pdfUrl: 'media/docs/Browsing_and_Email_Visual_Primer.pdf',
      pdfLabel: 'Browsing & Email Visual Primer (.PDF, 15 Slides)',
      pdfPages: 15
    },

    // ==========================================
    // 1. PRESENTATION (15 Visual Slides from Browsing_Email.pdf)
    // ==========================================
    presentation: [
      {
        slideNumber: 1,
        image: 'media/slides/mod2/slide-01.png',
        title: 'Internet Browsing & Essential Digital Skills',
        speech: 'Slide 1: Internet Browsing and Essential Digital Skills. A visual masterclass and quick-reference guide to navigating the web safely. The Golden Rule: You cannot break the internet. You cannot break this computer. Everything you click today is safe.'
      },
      {
        slideNumber: 2,
        image: 'media/slides/mod2/slide-02.png',
        title: 'Course Learning Roadmap',
        speech: 'Slide 2: Course Learning Roadmap. Today we cover five practical skills: 1, Web Browsers, window anatomy and tab control. 2, Search Engines, keywords and finding facts. 3, Bookmarks, saving and organizing favorites. 4, Safe Downloads, file types and malware prevention. 5, Email and Safety, composing messages, attachments, and anti-phishing.'
      },
      {
        slideNumber: 3,
        image: 'media/slides/mod2/slide-03.png',
        title: 'The Web Browser vs. The Search Engine',
        speech: 'Slide 3: The Web Browser versus The Search Engine. The Web Browser is the vehicle you ride in to travel across the internet, such as Google Chrome, Microsoft Edge, or Apple Safari. The Search Engine is the specialized librarian that lives inside your browser, such as Google, Bing, or DuckDuckGo, scanning billions of pages to answer your questions.'
      },
      {
        slideNumber: 4,
        image: 'media/slides/mod2/slide-04.png',
        title: 'Anatomy of a Browser Window',
        speech: 'Slide 4: Anatomy of a Browser Window. Number 1 is the Address Bar, the steering wheel at the top where you type an exact website address and press Enter. Number 2 is the Back Arrow pointing left to return to your previous page. Number 3 is the circular Refresh arrow to reload a stuck page. Number 4 is Tabs at the very top edge so you can keep multiple pages open in one window.'
      },
      {
        slideNumber: 5,
        image: 'media/slides/mod2/slide-05.png',
        title: 'Managing Tabs Efficiently',
        speech: 'Slide 5: Managing Tabs Efficiently. Click the plus sign at the very top or press Control T to open a New Tab. Click the small X on a specific tab or press Control W to close it cleanly without closing the whole browser. And if you close a tab by mistake, press Control Shift T to restore it instantly.'
      },
      {
        slideNumber: 6,
        image: 'media/slides/mod2/slide-06.png',
        title: 'Smart Search Query Transformation',
        speech: 'Slide 6: Smart Search Query Transformation. Rule 1: Use keywords, not full sentences. Type winter boots Winnipeg sale instead of a long question. Rule 2: Put quotation marks around words to force an exact match, like Winnipeg public library hours. Rule 3: Include your city or neighborhood, like walk in clinic downtown.'
      },
      {
        slideNumber: 7,
        image: 'media/slides/mod2/slide-07.png',
        title: 'Evaluating Search Results & Website Domains',
        speech: 'Slide 7: Evaluating Search Results and Website Domains. Watch for the Sponsored label at the top of search results because companies pay for those ad spots. Scroll down past ads for authentic pages, and check domain endings: dot C A or dot G O V for official government institutions, dot O R G for non-profits, and dot C O M for commercial businesses.'
      },
      {
        slideNumber: 8,
        image: 'media/slides/mod2/slide-08.png',
        title: 'Saving Favorite Websites with Bookmarks',
        speech: 'Slide 8: Saving Favorite Websites with Bookmarks. When you stop reading a book, you use a bookmark so you never lose your place. Click the Star Icon on the right side of the address bar, click Done, and open your saved site with one click from the Bookmarks Bar. Pro-Tip: shorten long names to simple words like Bank or Weather.'
      },
      {
        slideNumber: 9,
        image: 'media/slides/mod2/slide-09.png',
        title: 'Viewing vs. Downloading & Where Files Go',
        speech: 'Slide 9: Viewing versus Downloading. Viewing is like looking at a painting in a museum, while Downloading saves a permanent copy on your computer, like a package delivered to your hallway closet. Right-click an image to choose Save image as, watch the downward arrow icon at the top right, and open the yellow folder on your taskbar to find everything inside Downloads.'
      },
      {
        slideNumber: 10,
        image: 'media/slides/mod2/slide-10.png',
        title: 'Recognizing Safe vs. Hazardous File Types',
        speech: 'Slide 10: Recognizing Safe versus Hazardous File Types. Green Zone files like dot P D F documents, forms, and dot J P G or dot P N G photos are safe to view and read. Red Zone files like dot E X E or dot B A T are executable installers that run software on your computer. Never click an E X E file unless you intentionally requested it from a verified trusted source.'
      },
      {
        slideNumber: 11,
        image: 'media/slides/mod2/slide-11.png',
        title: 'Everyday Email: The Mailroom Metaphor',
        speech: 'Slide 11: Everyday Email, The Mailroom Metaphor. 1, Inbox is your front door where incoming messages arrive, with unread letters shown in bold text. 2, Compose with the plus sign or pencil icon is your writing desk. 3, Sent Items is your permanent record book. 4, Drafts holds unfinished messages. 5, Spam and Trash hold junk mail and deleted messages.'
      },
      {
        slideNumber: 12,
        image: 'media/slides/mod2/slide-12.png',
        title: 'Anatomy of a Message & Attachments',
        speech: 'Slide 12: Anatomy of a Message and Attachments. Remember the 3 mandatory lines of an email: 1, Exact To address including the at symbol. 2, The Subject headline, 2 to 4 short words explaining your topic. 3, A polite message in the white Body area. To attach a safe P D F or photo from your Downloads folder, click the Paperclip icon.'
      },
      {
        slideNumber: 13,
        image: 'media/slides/mod2/slide-13.png',
        title: 'Cyber Defense: The 3 Signs of a Fake Email (Phishing)',
        speech: 'Slide 13: Cyber Defense, The 3 Signs of a Fake Email. Watch out for: 1, Fake Urgency telling you to act within 24 hours. 2, Mismatched Sender addresses where the real email ends in random letters. 3, Password or banking requests. Legitimate organizations never email asking for your password or card PIN. Action Rule: do not click any links, delete the email immediately.'
      },
      {
        slideNumber: 14,
        image: 'media/slides/mod2/slide-14.png',
        title: 'Troubleshooting Common Glitches',
        speech: 'Slide 14: Troubleshooting Common Glitches. Page frozen? Press the F5 key or click the circular Refresh arrow. Text too small? Hold Control and tap the plus key to zoom in, or Control zero to reset. Lost a page you visited yesterday? Press Control H to open your Browsing History.'
      },
      {
        slideNumber: 15,
        image: 'media/slides/mod2/slide-15.png',
        title: 'Your Digital Toolkit: A Synthesis Cheat Sheet',
        speech: 'Slide 15: Your Digital Toolkit Cheat Sheet. Use the Address Bar for exact sites, Refresh for stuck pages, Bookmarks Star for favorites, Downloads folder for saved files, P D F and J P G for safe documents, avoid unknown E X E files, and always include a 2 to 4 word Email Subject. Great job today!'
      }
    ],

    // ==========================================
    // 2. TEXT LESSON & ILLUSTRATED VISUAL PRIMER
    // ==========================================
    textLesson: {
      heading: 'Internet Browsing, Downloads & Email Safety — Visual Primer & Study Guide',
      summary: 'Complete illustrated handbook based on "Browsing & Email Visual Primer" (15 Pages), "Internet Browsing: Mastering Essential Web Skills" (24 Slides), and "Comprehensive Review & Quiz". Learn browsers vs. search engines, smart keywords, bookmarks, safe downloads, and phishing-safe email habits.',
      downloadUrl: 'media/docs/Browsing_and_Email_Visual_Primer.pdf',
      downloadLabel: 'Browsing & Email Visual Primer (.PDF, 11 MB, 15 Pages) — illustrated diagrams & cheat sheet',
      reviewDocUrl: 'media/docs/Review_and_Quiz_Internet_Browsing_Email.docx',
      cheatSheetHeaders: ['Control / Feature', 'Visual Indicator / Location', 'What It Does & How to Use It'],
      sections: [
        {
          icon: '🌐',
          subheading: '1. Web Browser vs. Search Engine & Window Anatomy',
          body: '• Web Browser (Your Vehicle): Installed software on your computer (Google Chrome, Microsoft Edge, Apple Safari, Firefox) that opens and displays websites.\n• Search Engine (Your Librarian): A website tool inside your browser (Google, Bing, DuckDuckGo) that searches billions of pages when you do not know the exact website address.\n• 4 Key Browser Controls: (1) Address Bar at the top (type exact URLs & press Enter); (2) Back Arrow (←) to return to the previous page; (3) Circular Refresh Arrow (↻) or F5 to reload frozen pages; (4) Tabs (+) to keep multiple pages open in one window.'
        },
        {
          icon: '📑',
          subheading: '2. Managing Tabs & Useful Shortcuts',
          body: '• Open a New Tab: Click the small (+) icon at the top tab strip (or press Ctrl + T).\n• Close One Tab: Click the tiny (x) on that tab (or press Ctrl + W). Warning: the big Red X in the top-right corner closes the entire browser program!\n• Restore Closed Tab: Press Ctrl + Shift + T to reopen a tab you closed by accident.\n• Zoom & History: Hold Ctrl + (+) to enlarge small text (Ctrl + 0 resets to 100%). Press Ctrl + H to find a website you visited yesterday.'
        },
        {
          icon: '🔍',
          subheading: '3. Smart Keyword Searching & Domain Trust',
          body: '• Use Keywords, Not Full Sentences: Type short, direct words like "winter jackets Winnipeg sale" instead of long conversational questions.\n• Exact Quotes & Location: Put quotes around exact phrases (e.g., "Winnipeg public library hours") and add your city or neighborhood.\n• Spot Sponsored Results: The top 1–2 links labeled "Sponsored" or "Ad" are paid advertisements — scroll down to find official links.\n• Check Domain Endings: .ca and .gov = official Canadian & government institutions (most trustworthy); .org = community organizations & libraries; .com = commercial stores.'
        },
        {
          icon: '⭐',
          subheading: '4. Bookmarks & Saving Favorites',
          body: '• Just like putting a paper bookmark inside a book, saving a Bookmark lets you revisit important websites (clinic, school, bus schedule, weather) with one click.\n• How to Save: Click the Star Icon (★) on the right side of the Address Bar (or press Ctrl + D), give it a short clear name like "Bank" or "Weather", and click Done.\n• Where It Lives: Your saved sites sit neatly on the horizontal Bookmarks Bar right underneath the Address Bar.'
        },
        {
          icon: '📥',
          subheading: '5. Viewing vs. Downloading & File Extension Safety',
          body: '• Viewing vs. Downloading: Viewing shows a page temporarily on your screen (like admiring a painting in a museum). Downloading saves a permanent copy onto your computer (like a package delivered to your hallway closet).\n• Where Files Go: All saved forms, PDFs, and photos land automatically inside Windows’ yellow Folder icon → Downloads folder.\n• Green Zone (Safe Files): .pdf (documents, transit schedules, forms) and .jpg / .png (photos and images).\n• Red Zone (Caution Files): .exe / .bat / .vbs are executable installers/scripts. Never run an .exe or click bright flashing "DOWNLOAD NOW" ad buttons unless you trust the source.'
        },
        {
          icon: '✉️',
          subheading: '6. Everyday Email & Anti-Phishing Defense',
          body: '• Core Mailboxes: Inbox (front door for incoming mail; bold = unread), Compose (writing desk), Sent Items (record book), Drafts (unfinished pile), Spam & Trash (junk/deleted).\n• 3 Mandatory Fields: (1) To — exact email address containing "@"; (2) Subject — short 2–4 word headline describing your topic (never leave blank!); (3) Body — polite greeting and message. Use the Paperclip icon to attach safe .pdf or .jpg files.\n• 3 Red Flags of Phishing Scams: (1) Fake urgency ("Account locked! Act within 24 hours!"); (2) Mismatched random sender email address; (3) Asking for passwords, PINs, or card numbers. Never click — delete immediately!'
        }
      ],
      cheatSheet: [
        { physical: 'Address Bar', name: 'Long white bar at top', intent: 'Type the exact website address here and press Enter.' },
        { physical: 'Back Button', name: 'Arrow pointing Left (←)', intent: 'Takes you back to the previous web page. Your "undo" button.' },
        { physical: 'Refresh', name: 'Circular Arrow (↻ / F5)', intent: 'Reloads the page if it gets stuck or doesn\'t open properly.' },
        { physical: 'New Tab', name: 'Plus Sign (+) at very top', intent: 'Opens a fresh new page without losing your current website.' },
        { physical: 'Bookmark', name: 'Star Icon (★) in address bar', intent: 'Saves the website to your bar so you can open it with one click anytime.' },
        { physical: 'Link Pointer', name: 'Arrow turns into a Hand', intent: 'Means you can single-click this item to jump to a new page or document.' },
        { physical: 'Downloads', name: 'Yellow folder → Downloads', intent: 'The place on your computer where all downloaded files are kept.' },
        { physical: 'Safe File', name: '.pdf or .jpg / .png', intent: 'Standard documents and photos that are safe to view and read.' },
        { physical: 'Warning File', name: '.exe or .bat', intent: 'An installation file. Do NOT download unless from a known, official source.' },
        { physical: 'Email Subject', name: 'Field above email message', intent: 'Short 2–4 word title describing your email. Never leave blank!' }
      ]
    },

    // ==========================================
    // 3. VIDEO SLOT (Empty Placeholder — Video Not Recorded Yet)
    // ==========================================
    videoLesson: {
      title: 'Internet Browsing & Email Video Walkthrough',
      duration: '',
      videoUrl: '',
      description: 'The video walkthrough for Lecture 2 is not uploaded yet and will appear in this tab once recorded.',
      emptyTitle: 'Video Walkthrough Coming Soon',
      emptyNote: 'The video for Lecture 2 has not been recorded yet. Use the 15-Page Visual Presentation, Text Guide, Audio Vocabulary, and 15-Question Quiz to master every skill.',
      subtitlesAvailable: false
    },

    // ==========================================
    // 4. AUDIO SLOT (Audio Player / Pronunciation Slot)
    // ==========================================
    audioLesson: {
      title: 'Pronunciation & Audio Guidance: Internet & Email Vocabulary',
      duration: '2 min 05 sec',
      audioUrl: '',
      vocabulary: [
        { word: 'Web Browser', phonetic: 'Web Brow-zer', meaning: 'Program like Chrome or Edge used to visit websites' },
        { word: 'Search Engine', phonetic: 'Surch En-jin', meaning: 'Website librarian like Google that finds pages using keywords' },
        { word: 'Address Bar', phonetic: 'Ad-dress Bar', meaning: 'Long bar at the top where you type a website URL' },
        { word: 'Refresh', phonetic: 'Re-fresh', meaning: 'Circular arrow or F5 key to reload a frozen page' },
        { word: 'Bookmark', phonetic: 'Book-mark', meaning: 'Star icon that saves favorite websites for one-click opening' },
        { word: 'Downloading', phonetic: 'Down-load-ing', meaning: 'Saving a permanent copy of a file onto your computer' },
        { word: 'Downloads Folder', phonetic: 'Down-loads Fol-der', meaning: 'Default Windows folder where saved files and PDFs are stored' },
        { word: 'PDF File', phonetic: 'P-D-F File', meaning: 'Safe portable document format used for forms and schedules' },
        { word: 'Email Subject', phonetic: 'E-mail Sub-jekt', meaning: 'Short 2 to 4 word headline explaining your email topic' },
        { word: 'Phishing Scam', phonetic: 'Fish-ing Skam', meaning: 'Fake urgent message trying to steal passwords or banking info' }
      ],
      transcription: 'Listen carefully: "Web Browser", "Search Engine", "Address Bar", "Refresh", "Bookmark", "Downloading", "Downloads Folder", "PDF File", "Email Subject", "Phishing Scam". Practice repeating each word aloud.',
      speechPrompt: 'Welcome to Lesson 2: Internet Browsing, Downloads, and Email Safety. Remember the Golden Rule: you cannot break the internet. Use your Web Browser as a car, type short keywords into your Search Engine, save favorite sites with the Bookmark star, check your Downloads folder for safe PDF documents, and delete suspicious phishing emails immediately.'
    },

    // ==========================================
    // 5. STUDENT & LOGGED-IN USER MATERIALS (from media/docs/)
    //    NOTE: Teacher-exclusive Lesson_Plan_and_Teaching_Script_Internet_Browsing.docx is NEVER listed here.
    // ==========================================
    studentMaterials: [
      {
        id: 'mat2_pptx',
        type: 'presentation',
        badge: 'PPTX Presentation • 24 Slides',
        icon: '📊',
        title: 'Internet Browsing: Mastering Essential Web Skills',
        description: 'Official 24-slide classroom deck covering browsers, smart keywords, domains, bookmarks, downloads, and email defense.',
        file: 'media/docs/Internet_Browsing_Essential_Web_Skills.pptx',
        size: '1.2 MB',
        previewTab: 'presentation',
        previewMode: 'deck'
      },
      {
        id: 'mat2_pdf',
        type: 'pdf',
        badge: 'Visual Primer PDF • 15 Pages',
        icon: '📕',
        title: 'Browsing & Email Visual Primer Handbook',
        description: 'Full-color 15-page visual guide covering browser anatomy, tab shortcuts, domain trust, Downloads closet, and cyber defense.',
        file: 'media/docs/Browsing_and_Email_Visual_Primer.pdf',
        size: '11 MB',
        previewTab: 'presentation',
        previewMode: 'pdf'
      },
      {
        id: 'mat2_review_docx',
        type: 'docx',
        badge: 'Review & Quiz DOCX',
        icon: '📝',
        title: 'Internet Browsing & Email Quick Review & Quiz',
        description: '10-point quick review guide plus the 15-question student assessment with answer explanations.',
        file: 'media/docs/Review_and_Quiz_Internet_Browsing_Email.docx',
        size: '639 KB',
        previewTab: 'text',
        previewMode: 'cheatsheet'
      }
    ],

    // ==========================================
    // 6. QUIZ (15 Questions from Official Review DOCX)
    // ==========================================
    quiz: {
      title: 'Module 2 Knowledge Check: Internet Browsing, Downloads & Email Safety',
      timeLimitMinutes: 15,
      questions: [
        {
          id: 'm2_q1_browser',
          type: 'radio',
          prompt: '1. Which program is an Internet Browser used to view web pages?',
          options: [
            { id: 'm2_1a', text: 'Google Chrome', icon: '🌐', isCorrect: true },
            { id: 'm2_1b', text: 'Windows Calculator', icon: '🧮', isCorrect: false },
            { id: 'm2_1c', text: 'Recycle Bin', icon: '🗑️', isCorrect: false },
            { id: 'm2_1d', text: 'Notepad', icon: '🗒️', isCorrect: false }
          ],
          explanation: 'Google Chrome (along with Microsoft Edge, Firefox, and Apple Safari) is an internet browser used to view websites.'
        },
        {
          id: 'm2_q2_diff',
          type: 'radio',
          prompt: '2. What is the difference between a Web Browser and a Search Engine?',
          options: [
            { id: 'm2_2a', text: 'The browser is your screen; the search engine is your keyboard', icon: '🖥️', isCorrect: false },
            { id: 'm2_2b', text: 'The browser is the vehicle you travel in; the search engine is the librarian that finds information', icon: '🚗', isCorrect: true },
            { id: 'm2_2c', text: 'There is no difference, they are identical', icon: '⚖️', isCorrect: false },
            { id: 'm2_2d', text: 'The search engine only works when the computer is turned off', icon: '🔌', isCorrect: false }
          ],
          explanation: 'The browser is your tool/vehicle to view pages; the search engine is the librarian/index inside it.'
        },
        {
          id: 'm2_q3_addressbar',
          type: 'radio',
          prompt: '3. Where do you type the address of a website when you want to visit it directly?',
          options: [
            { id: 'm2_3a', text: 'In the search box on desktop wallpaper', icon: '🖼️', isCorrect: false },
            { id: 'm2_3b', text: 'In the Address Bar at the top of the browser window', icon: '📍', isCorrect: true },
            { id: 'm2_3c', text: 'In the password box', icon: '🔑', isCorrect: false },
            { id: 'm2_3d', text: 'Inside the mouse settings', icon: '🖱️', isCorrect: false }
          ],
          explanation: 'You type exact website URLs into the Address Bar at the top of the browser window and press Enter.'
        },
        {
          id: 'm2_q4_back',
          type: 'radio',
          prompt: '4. What happens when you click the Back Arrow (←) button in your browser?',
          options: [
            { id: 'm2_4a', text: 'It deletes your computer files', icon: '🗑️', isCorrect: false },
            { id: 'm2_4b', text: 'It returns you to the previous webpage you were looking at', icon: '⬅️', isCorrect: true },
            { id: 'm2_4c', text: 'It shuts down the computer', icon: '⏻', isCorrect: false },
            { id: 'm2_4d', text: 'It reboots the monitor', icon: '🖥️', isCorrect: false }
          ],
          explanation: 'The Back Arrow returns you to the previous webpage — it works like a digital "undo" button.'
        },
        {
          id: 'm2_q5_refresh',
          type: 'radio',
          prompt: '5. What does the circular arrow button (↻) next to the address bar do?',
          options: [
            { id: 'm2_5a', text: 'Reloads (refreshes) the webpage if it is stuck or slow', icon: '↻', isCorrect: true },
            { id: 'm2_5b', text: 'Turns the screen upside down', icon: '🙃', isCorrect: false },
            { id: 'm2_5c', text: 'Prints the page on paper', icon: '🖨️', isCorrect: false },
            { id: 'm2_5d', text: 'Closes your internet connection', icon: '📡', isCorrect: false }
          ],
          explanation: 'The circular Refresh button (or F5 key) reloads fresh content when a page freezes or updates.'
        },
        {
          id: 'm2_q6_newtab',
          type: 'radio',
          prompt: '6. What should you click if you want to open a new website while keeping your current page open?',
          options: [
            { id: 'm2_6a', text: 'The Red X in the top right corner', icon: '❌', isCorrect: false },
            { id: 'm2_6b', text: 'The New Tab button (the plus sign + at the top)', icon: '➕', isCorrect: true },
            { id: 'm2_6c', text: 'The computer power button', icon: '⏻', isCorrect: false },
            { id: 'm2_6d', text: 'The backspace key on your keyboard', icon: '⌫', isCorrect: false }
          ],
          explanation: 'The New Tab plus (+) button (or Ctrl + T) opens a fresh page without losing your active tab.'
        },
        {
          id: 'm2_q7_keywords',
          type: 'radio',
          prompt: '7. When searching for information on Google, which query is best and most effective?',
          options: [
            { id: 'm2_7a', text: '"Hello computer please tell me where can I buy cheap winter jackets for my whole family in Winnipeg Canada"', icon: '💬', isCorrect: false },
            { id: 'm2_7b', text: '"winter jackets Winnipeg sale"', icon: '🔍', isCorrect: true },
            { id: 'm2_7c', text: '"I want to buy clothes today"', icon: '👕', isCorrect: false },
            { id: 'm2_7d', text: '"Where is store"', icon: '❓', isCorrect: false }
          ],
          explanation: 'Short, clear keywords (including your city) give the most accurate search results.'
        },
        {
          id: 'm2_q8_sponsored',
          type: 'radio',
          prompt: '8. In search results, what does the label "Sponsored" or "Ad" next to a link mean?',
          options: [
            { id: 'm2_8a', text: 'It is an official government message', icon: '🏛️', isCorrect: false },
            { id: 'm2_8b', text: 'A company paid money to place their link at the very top of the results', icon: '💰', isCorrect: true },
            { id: 'm2_8c', text: 'It is the only safe link on the page', icon: '🛡️', isCorrect: false },
            { id: 'm2_8d', text: 'The link is broken and cannot be opened', icon: '🚫', isCorrect: false }
          ],
          explanation: '"Sponsored" indicates a paid advertisement. Scroll down past ads to find authentic non-paid pages.'
        },
        {
          id: 'm2_q9_domains',
          type: 'radio',
          prompt: '9. Which website domain ending is commonly used by official Canadian government institutions?',
          options: [
            { id: 'm2_9a', text: '.com', icon: '🛒', isCorrect: false },
            { id: 'm2_9b', text: '.ca or .gov', icon: '🇨🇦', isCorrect: true },
            { id: 'm2_9c', text: '.biz', icon: '💼', isCorrect: false },
            { id: 'm2_9d', text: '.fun', icon: '🎈', isCorrect: false }
          ],
          explanation: '.ca (Canada) and .gov (government) represent official, highly trusted institutions.'
        },
        {
          id: 'm2_q10_bookmark',
          type: 'radio',
          prompt: '10. You found an important website (like your school or clinic) and want to save it to open easily tomorrow. What do you click?',
          options: [
            { id: 'm2_10a', text: 'The Bookmark Star icon (★) in the address bar', icon: '⭐', isCorrect: true },
            { id: 'm2_10b', text: 'The Delete button on your keyboard', icon: '⌫', isCorrect: false },
            { id: 'm2_10c', text: 'The Refresh button', icon: '↻', isCorrect: false },
            { id: 'm2_10d', text: 'The Minimize minus button', icon: '➖', isCorrect: false }
          ],
          explanation: 'The Bookmark Star icon (★) saves the page to your Bookmarks Bar for one-click access anytime.'
        },
        {
          id: 'm2_q11_download_vs_view',
          type: 'radio',
          prompt: '11. What is the difference between viewing a web page and downloading a file?',
          options: [
            { id: 'm2_11a', text: 'Viewing only displays information on screen; downloading saves a permanent copy to your computer', icon: '📥', isCorrect: true },
            { id: 'm2_11b', text: 'Downloading turns off your internet connection', icon: '📡', isCorrect: false },
            { id: 'm2_11c', text: 'Viewing saves the file to your desktop automatically', icon: '🖥️', isCorrect: false },
            { id: 'm2_11d', text: 'There is no difference', icon: '⚖️', isCorrect: false }
          ],
          explanation: 'Downloading creates a permanent local copy stored on your computer, while viewing only shows it on screen.'
        },
        {
          id: 'm2_q12_downloads_folder',
          type: 'radio',
          prompt: '12. When you download a PDF form or image from the internet, in which Windows folder will you find it?',
          options: [
            { id: 'm2_12a', text: 'Recycle Bin', icon: '🗑️', isCorrect: false },
            { id: 'm2_12b', text: 'Downloads folder', icon: '📁', isCorrect: true },
            { id: 'm2_12c', text: 'Windows System folder', icon: '⚙️', isCorrect: false },
            { id: 'm2_12d', text: 'Screensaver folder', icon: '🖼️', isCorrect: false }
          ],
          explanation: 'Windows automatically places downloaded files into your Downloads folder.'
        },
        {
          id: 'm2_q13_safe_filetype',
          type: 'radio',
          prompt: '13. Which of the following downloaded files is generally a safe document to read?',
          options: [
            { id: 'm2_13a', text: 'application_setup.exe', icon: '⚠️', isCorrect: false },
            { id: 'm2_13b', text: 'unknown_program.bat', icon: '🚫', isCorrect: false },
            { id: 'm2_13c', text: 'transit_schedule.pdf', icon: '📄', isCorrect: true },
            { id: 'm2_13d', text: 'payment_script.vbs', icon: '🚨', isCorrect: false }
          ],
          explanation: '.pdf is a safe standard document format, while .exe, .bat, and .vbs can run executable software or scripts.'
        },
        {
          id: 'm2_q14_subject',
          type: 'radio',
          prompt: '14. When writing an email, what should you always write in the "Subject" line?',
          options: [
            { id: 'm2_14a', text: 'Your secret password and username', icon: '🔑', isCorrect: false },
            { id: 'm2_14b', text: 'A short 2 to 4 word summary describing the purpose of your email', icon: '✉️', isCorrect: true },
            { id: 'm2_14c', text: 'Your credit card number', icon: '💳', isCorrect: false },
            { id: 'm2_14d', text: 'The full text of your entire letter', icon: '📜', isCorrect: false }
          ],
          explanation: 'A concise 2–4 word Subject line immediately tells the recipient what your email is about.'
        },
        {
          id: 'm2_q15_phishing',
          type: 'radio',
          prompt: '15. You receive an urgent email saying: "Your bank account is locked! Click here immediately to enter your password and card number." What should you do?',
          options: [
            { id: 'm2_15a', text: 'Click the link immediately and enter your banking details', icon: '⚠️', isCorrect: false },
            { id: 'm2_15b', text: 'Forward it to your family members so they can click it too', icon: '📤', isCorrect: false },
            { id: 'm2_15c', text: 'Do NOT click the link; delete the email or report it (it is a phishing scam!)', icon: '🛡️', isCorrect: true },
            { id: 'm2_15d', text: 'Reply with your secret password', icon: '🔓', isCorrect: false }
          ],
          explanation: 'Real banks and government offices never email urgent links demanding passwords or card numbers — it is a phishing scam.'
        }
      ]
    },

    // ==========================================
    // 7. TEACHER-EXCLUSIVE NOTES & FULL VERBATIM SCRIPT
    //    (HIDDEN FROM STUDENTS! Rendered ONLY for authenticated Teachers & Admin downloads)
    // ==========================================
    teacherNotes: {
      teacherExclusiveDoc: {
        title: 'Lesson Plan & Comprehensive Teaching Script — Internet Browsing & Digital Communication (.DOCX)',
        file: 'media/docs/Lesson_Plan_and_Teaching_Script_Internet_Browsing.docx',
        size: '851 KB',
        badge: 'Teacher-Exclusive Script',
        description: 'Exclusive instructor manual with complete 9-block verbatim script, 4 guided lab missions, and troubleshooting edge cases.'
      },
      courseInfo: {
        audience: 'Adult learners, newcomers & seniors with beginner/limited digital literacy (CLB 1–3 friendly)',
        duration: '90–120 Minutes (45–50 mins guided demo + 45–60 mins hands-on lab missions)',
        languageLevel: 'CLB 1–3 Friendly • Basic-to-Intermediate English',
        equipment: 'Projector, Windows 10/11 PCs, stable internet, Chrome/Edge, training webmail accounts, printed cheat-sheets'
      },
      learningGoal: 'Demystify web browsing, search engines, bookmarks, safe file downloads, and email safety through real-world physical metaphors ("car & librarian", "hallway Downloads closet", "front door Inbox") so newcomers gain independent web confidence without fear.',
      methodologyTips: [
        'Say – Show – Do – Check Protocol: State the action in plain English, demonstrate it twice on the projector while highlighting the cursor, instruct students to do it, and scan the room to confirm before advancing.',
        'Real-World Physical Metaphors: Web Browser = A car; Internet = Highway network; Search Engine = Library catalog; Web Address = Street postal address; Downloads = Packages delivered to your hallway closet.',
        'Patience & Low-Stress Environment: Repeat reassuringly — "Nothing you click today can break the machine or the internet."',
        'Hands Off the Student Mouse: Point with your finger or guide verbally. Never take over a student\'s mouse; building their own muscle memory is essential.'
      ],
      scriptBlocks: [
        {
          title: 'Block 1: Welcome, Comfort Check & Mental Reset',
          duration: '10 Minutes',
          objective: 'Establish psychological safety, review mouse confidence, and frame the day’s journey.',
          script: '"Good morning, everyone! Welcome back to our computer class! Please make yourself comfortable. Adjust your chair so your arms rest easily on the desk. Shake out your hands. Last week, you mastered the computer mouse and keyboard. Today, we open the door to the entire world: The Internet. Before we touch a single key, remember our golden rule: You cannot break the internet. You cannot break this computer. Everything we do today is safe. If you ever get stuck or see a window you don’t recognize, do not panic. Raise your hand high, and I will be right there with a smile. Let us begin!"',
          teacherActions: [
            'Check posture and chair height across the room before launching browsers.',
            'Reinforce the "raise your hand superpower" norm to remove performance anxiety.'
          ]
        },
        {
          title: 'Block 2: What is an Internet Browser? Anatomy of the Window',
          duration: '18 Minutes',
          objective: 'Distinguish the desktop from a browser program and identify Address Bar, Back Arrow, Refresh, Tabs, and Close.',
          script: '"Look at my screen at the front. How do we visit a website in Toronto, read news from your home country, or check the weather? We need a special vehicle called a Web Browser — Google Chrome (red, yellow, green, blue circle) or Microsoft Edge. Point your arrow, freeze your hand, double-click Chrome! Now look at the 4 vital buttons: (1) Address Bar — the Steering Wheel at the top where you type a website address; (2) Back Arrow pointing left — your digital undo button to turn around; (3) Refresh circle — reloads a stuck page; (4) Tabs with the tiny plus (+) sign — open multiple rooms in one house!"',
          teacherActions: [
            'Red Flag: Students typing URLs into Windows desktop search instead of the browser Address Bar. Point directly to the white bar at the top.',
            'Check: Contrast closing a single tab (tiny x on the tab) vs. closing the whole browser (big red X at top right).'
          ]
        },
        {
          title: 'Block 3: Search Engine vs. Web Browser',
          duration: '15 Minutes',
          objective: 'Clarify that Chrome/Edge is the viewer/vehicle, while Google/Bing is the search librarian inside it.',
          script: '"Students always ask: Is Google Chrome the same thing as Google Search? No! Think of it like this: Google Chrome is your car — it drives you down the road. Google Search is the librarian sitting inside the library who knows where every book is kept. If you know the exact address, type it straight into the Address Bar. If you only have a question, click the big search box with the magnifying glass — your search librarian!"',
          teacherActions: [
            'Have every student left-click the Address Bar, navigate to a search engine, and wait until all screens match.',
            'Emphasize the difference between typing a direct URL vs. asking a question.'
          ]
        },
        {
          title: 'Block 4: Finding Information & Evaluating Results',
          duration: '15 Minutes',
          objective: 'Search using concise keywords, spot Sponsored ads, recognize trusted domains (.ca/.gov/.org), and identify links.',
          script: '"You do not need full sentences. Do not type: Hello please tell me where I can find cheap winter boots. Use Keywords — just the bricks! For example: winter boots Winnipeg sale. Let us try: Winnipeg public library hours. Now look at the top 1 or 2 results: see the tiny bold word Sponsored or Ad? A company paid to sit at the top. Scroll below ads to see real results: .ca or .gov are official Canadian government sites, .org are community organizations, and .com are stores. When your arrow turns into a pointing hand, single left-click once!"',
          teacherActions: [
            'Project live search results and circle the Sponsored/Ad badge so newcomers recognize paid placements.',
            'Remind students that web links take one single tap (not a double-click).'
          ]
        },
        {
          title: 'Block 5: Managing Bookmarks & History',
          duration: '12 Minutes',
          objective: 'Save favorite pages with the Bookmark Star (★) and locate them on the Bookmarks Bar.',
          script: '"When you stop reading a 500-page paper book to make dinner, you put a paper bookmark between the pages. Your browser does the same thing! Look at the top right of your Address Bar: see the small Star icon? Left-click the Star once, shorten the name if it is too long, and click Done. Tomorrow, one single click on your Bookmarks Bar brings you right back!"',
          teacherActions: [
            'Verify students know how to show the Bookmarks Bar and rename bookmarks cleanly (e.g., "Library" or "Bus").'
          ]
        },
        {
          title: 'Block 6: Saving vs. Downloading Information & File Safety',
          duration: '15 Minutes',
          objective: 'Differentiate viewing online from downloading locally, open Windows Downloads folder, and spot .pdf/.jpg vs. .exe/.bat.',
          script: '"Reading news online is like looking at a painting in a museum. Downloading makes a permanent copy in your computer, like a package delivered to your hallway closet — the Windows Downloads folder! Click the yellow folder icon on the taskbar and open Downloads. Always check the last three letters of a file name: .pdf and .jpg or .png are SAFE documents and photos. .exe or .bat are software installers — NEVER download or run an .exe from an unknown website!"',
          teacherActions: [
            'Demonstrate right-clicking a photo ("Save image as...") and checking the top-right downward arrow tray.',
            'Quiz students verbally on .pdf vs .exe before moving to email.'
          ]
        },
        {
          title: 'Block 7: Essential Email Usage & Scam/Phishing Defense',
          duration: '15 Minutes',
          objective: 'Understand Inbox, Compose, To, Subject, Body, and recognize the 3 phishing warning signs.',
          script: '"Email is your digital mailbox. Inbox is your front door (bold text means unread). Compose is your writing desk. Every email needs 3 lines: To (exact address with @), Subject (a short 2–4 word headline, never empty!), and Body (your polite message). Be alert for Phishing scams: (1) Fake Urgency ("act within 24 hours!"), (2) Password or bank card requests (real organizations NEVER ask via email!), and (3) Strange mismatched sender addresses. If suspicious: do NOT click links — delete it!"',
          teacherActions: [
            'Show an example of hovering/inspecting a mismatched sender address.',
            'Highlight the Paperclip icon for attaching safe .pdf or .jpg files (20–25 MB limit).'
          ]
        },
        {
          title: 'Block 8: Guided Interactive Lab Drills',
          duration: '20–25 Minutes',
          objective: 'Translate concepts into independent muscle memory across 4 structured real-world missions.',
          script: '"Now it is your turn to drive! Complete these 4 missions step by step at your own pace: Mission 1 — check tomorrow’s weather in a new tab and close the tab. Mission 2 — search City of Winnipeg and bookmark the official .ca link. Mission 3 — download a sample PDF and locate it in your Windows Downloads folder. Mission 4 — compose and send a polite email with a Subject line to your instructor!"',
          teacherActions: [
            'Circulate silently without touching student mice; affirm each completed mission.',
            'Pair early finishers to practice Ctrl + H (History) or Ctrl + Plus (Zoom).'
          ]
        },
        {
          title: 'Block 9: Wrap-Up, Q&A, and Positive Reinforcement',
          duration: '10 Minutes',
          objective: 'Celebrate digital independence, reinforce the Golden Rule, and preview next week’s lesson.',
          script: '"Hands off your mice, everyone! Stretch your shoulders back and breathe in. Two hours ago, the internet felt like a confusing maze. Now you can open a browser, search with smart keywords, skip ads, bookmark favorites, find Downloads, and spot scam emails! You are becoming truly independent on the computer. Take your printed cheat-sheet home and be proud. Next week: online forms and strong passwords!"',
          teacherActions: [
            'Collect feedback questions and guide students to run the 15-question Quiz in WelcomePlace.'
          ]
        }
      ],
      practiceTracksTitle: '🧪 Guided Interactive Lab Missions (Block 8)',
      practiceTracks: [
        { track: 'Mission 1: The Weather Check', tool: 'Browser Tabs & Search Engine', skill: 'New Tab (+), Keyword Search, Close Tab (x)', focus: 'Open a new tab, search "weather tomorrow", read temperature, and close only that tab' },
        { track: 'Mission 2: Bookmark the City', tool: 'Address Bar & Star Icon (★)', skill: 'Trusted .ca Domains & Bookmarks', focus: 'Search City of Winnipeg, verify official domain, click Star icon, confirm on Bookmarks Bar' },
        { track: 'Mission 3: The Safe Download', tool: 'Browser Tray & Windows Downloads Folder', skill: 'Downloading & Locating .pdf Files', focus: 'Download a sample 1-page PDF schedule, open the yellow folder taskbar icon → Downloads' },
        { track: 'Mission 4: The Polite Message', tool: 'Training Webmail (Compose)', skill: 'To, Subject (2–4 words) & Body', focus: 'Enter instructor email, write "Hello from Class" subject, type a 1-sentence greeting, and Send' }
      ],
      classroomExercises: [
        'Block 1: Welcome, Comfort Check & Golden Rule Reset (10 min).',
        'Block 2: Browser Anatomy — Address Bar, Back, Refresh, Tabs (18 min).',
        'Block 3–4: Browser vs. Search Engine & Smart Keyword Queries (30 min).',
        'Block 5–6: Bookmarks Bar & Downloads Closet + Safe vs. .exe File Types (27 min).',
        'Block 7–8: Email Compose, Anti-Phishing 3 Red Flags & 4 Guided Missions (35–40 min).'
      ],
      troubleshooting: [
        'Student typed search into Windows desktop search bar instead of the browser: Point to Chrome/Edge on the taskbar and remind — "Browser first, search second."',
        'Accidental Full-Screen mode (F11 pressed): Address bar disappears. Show the F11 key to toggle window borders cleanly back.',
        'Download blocked by browser security popup: Read the warning aloud together and teach clicking "Keep" only for verified known files.',
        'Student double-clicked a web link: Remind them that desktop icons take a double-click, while web links only need one gentle single tap.'
      ],
      verbatimScriptHighlights: [
        {
          block: 'Block 1 — The Golden Rule',
          quote: '"You cannot break the internet. You cannot break this computer. Everything we do today is safe."'
        },
        {
          block: 'Block 3 — Car & Librarian Metaphor',
          quote: '"Google Chrome is your car — it drives you down the road. Google Search is the librarian sitting inside who knows where every book is kept."'
        },
        {
          block: 'Block 6 — Museum vs. Closet',
          quote: '"Viewing online is looking at a painting in a museum. Downloading is delivering a permanent package to your hallway closet — the Downloads folder."'
        }
      ]
    }
  },
  {
    id: 'mod_email',
    code: 'MOD03_EMAIL',
    title: 'Introduction to Email',
    subtitle: 'Your Digital Post Office: email addresses, creating an account, mailbox folders, replying, CC/BCC, attachments, and email safety.',
    icon: '📧',
    badge: 'Module 3 • Beginner',
    tags: ['Email Basics', 'Inbox & Folders', 'CC / BCC', 'Email Safety'],

    presentationMeta: {
      pptxUrl: 'media/docs/Beginner_Email_Guide.pptx',
      pptxLabel: 'Your Digital Post Office: Beginner Email Guide (.PPTX, 14 Slides)',
      pdfUrl: 'media/docs/Beginner_Email_Guide.pdf',
      pdfLabel: 'Beginner Email Guide — Visual Primer (.PDF, 14 Pages)',
      pdfPages: 14
    },

    // ==========================================
    // 1. PRESENTATION (14 Visual Slides from Beginner_Email_Guide.pptx / .pdf)
    // ==========================================
    presentation: [
      {
        slideNumber: 1,
        image: 'media/slides/mod3/slide-01.png',
        title: 'Your Digital Post Office',
        speech: 'Slide 1: Your Digital Post Office. A beginner\'s visual guide to mastering email. Welcome to Lesson 3: Introduction to Email.'
      },
      {
        slideNumber: 2,
        image: 'media/slides/mod3/slide-02.png',
        title: 'What is Electronic Mail?',
        speech: 'Slide 2: What is Electronic Mail? Email stands for Electronic Mail. Instead of waiting days for a postal truck, your digital letter, photo, video, or document travels anywhere in the world in just one second. Major free email providers include Gmail, Outlook or Hotmail, and Yahoo.'
      },
      {
        slideNumber: 3,
        image: 'media/slides/mod3/slide-03.png',
        title: 'Reading a Digital Home Address',
        speech: 'Slide 3: Reading a Digital Home Address. Look at Annasmith at hotmail dot com. Every email address has three parts and no spaces: first, Annasmith is the username; second, the at symbol connects the person to their building, typed by holding Shift and pressing 2; third, hotmail dot com is the email provider.'
      },
      {
        slideNumber: 4,
        image: 'media/slides/mod3/slide-04.png',
        title: 'Setting Up Your Account',
        speech: 'Slide 4: Setting Up Your Account. Step 1: Click Create Account and enter your First Name, Last Name, and Birthdate. Step 2: Choose a unique email username. Step 3: Create a strong password by mixing letters with numbers and special characters like exclamation mark or hashtag, and write it down in a private notebook at home. Step 4: Verify your cell phone number with the security PIN sent by text message.'
      },
      {
        slideNumber: 5,
        image: 'media/slides/mod3/slide-05.png',
        title: 'The Folder Ecosystem',
        speech: 'Slide 5: The Folder Ecosystem. Number 1 is Inbox, where all new incoming messages arrive, with a bold number showing unread mail. Number 2 is Drafts, saving unfinished messages you haven\'t sent yet. Number 3 is Sent, keeping a copy of every delivered email. Number 4 is Spam or Junk, catching ads and suspicious mail—check it occasionally for important school or work emails. Number 5 is Trash, holding deleted messages for about 30 days.'
      },
      {
        slideNumber: 6,
        image: 'media/slides/mod3/slide-06.png',
        title: 'The Response Matrix: How to Answer Mail',
        speech: 'Slide 6: The Response Matrix, How to Answer Mail. Reply answers only the single person who sent the message. Reply All answers every person included on the original message—be careful and only use Reply All when everyone in the group needs your answer. Forward sends a copy of a received message to someone brand new, such as sharing a job posting with a friend.'
      },
      {
        slideNumber: 7,
        image: 'media/slides/mod3/slide-07.png',
        title: 'Writing a New Letter (Compose)',
        speech: 'Slide 7: Writing a New Letter, Compose. Click the plus Compose button at the top left to open a blank message. In To, type the exact email address. In Subject, write a short 2 to 4 word title and never leave it blank. In Message Body, start with a polite greeting, write your message, and sign your name. Then click the blue Send button.'
      },
      {
        slideNumber: 8,
        image: 'media/slides/mod3/slide-08.png',
        title: 'Including Extra People: CC vs. BCC',
        speech: 'Slide 8: Including Extra People, CC versus BCC. CC stands for Carbon Copy, like an open group postcard: everyone on the email chain can see that person\'s email address. BCC stands for Blind Carbon Copy, like a private whisper: the added person\'s email address stays completely hidden from everyone else.'
      },
      {
        slideNumber: 9,
        image: 'media/slides/mod3/slide-09.png',
        title: 'Attaching Files & Photos',
        speech: 'Slide 9: Attaching Files and Photos. You can send saved files, resumes, or pictures along with your message. Step 1: Click the Paperclip icon at the top or bottom of your message. Step 2: Choose your saved picture or PDF from your Desktop or Downloads folder. Step 3: Wait a moment for the file to load, then click Send.'
      },
      {
        slideNumber: 10,
        image: 'media/slides/mod3/slide-10.png',
        title: 'Recognizing the "Phishing" Scam',
        speech: 'Slide 10: Recognizing the Phishing Scam. Phishing refers to fake emails pretending to be your bank, Canada Post, or the government, designed to trick you. Watch for three red flags: Red Flag 1, a strange or unknown sender address; Red Flag 2, fake urgency like Your account is locked asking for private information; Red Flag 3, a mysterious link or unexpected attachment.'
      },
      {
        slideNumber: 11,
        image: 'media/slides/mod3/slide-11.png',
        title: 'The Golden Rules of Email Safety',
        speech: 'Slide 11: The Golden Rules of Email Safety. Do not open emails or unexpected attachments from unknown senders to prevent viruses. Do not click links if you are unsure where they go. Do not reply to spam with your credit card number. And never send private information such as your Social Insurance Number, banking passwords, or credit card numbers over email.'
      },
      {
        slideNumber: 12,
        image: 'media/slides/mod3/slide-12.png',
        title: 'Quick Troubleshooting Guide',
        speech: 'Slide 12: Quick Troubleshooting Guide. If an email bounces back with Address not found, open Sent and check spelling for spaces, commas, or a missing at symbol. Cannot find the at symbol? Hold Shift and press 2. Missing an important email? Check your Spam folder and click Not Spam. Cannot find your saved picture after clicking the Paperclip? Click Downloads or Desktop on the left side of the popup window.'
      },
      {
        slideNumber: 13,
        image: 'media/slides/mod3/slide-13.png',
        title: 'Hands-On Mission: Send a Picture',
        speech: 'Slide 13: Hands-On Mission, Send a Picture. Step 1: Open Google Images and search for flower. Step 2: Right-click a picture, choose Save image as, name it flower, and save to Desktop or Downloads. Step 3: Switch to Email and click Compose. Step 4: Type your instructor\'s address in To. Step 5: Type Flower Practice and your name in Subject. Step 6: Click the Paperclip to attach the flower picture. Step 7: Write a polite greeting and your name. Step 8: Double-check everything and click Send!'
      },
      {
        slideNumber: 14,
        image: 'media/slides/mod3/slide-14.png',
        title: 'Master Cheat-Sheet: Your Digital Desk',
        speech: 'Slide 14: Master Cheat-Sheet, Your Digital Desk. Remember: name at provider dot com with no spaces; Inbox, Sent, and Drafts; Compose to write a new letter; To and Subject; CC for open copy and BCC for hidden copy; Paperclip to attach files; Reply, Reply All, and Forward; and the Safety Rule: never share your SIN or passwords over email.'
      }
    ],

    // ==========================================
    // 2. TEXT LESSON & ILLUSTRATED VISUAL PRIMER
    // ==========================================
    textLesson: {
      heading: 'Introduction to Email — Visual Primer & Study Guide',
      summary: 'Complete illustrated handbook based on "Beginner Email Guide: Your Digital Post Office" (14-Page Visual Primer) and "Comprehensive Review & Quiz: Introduction to Email". Learn email anatomy, account setup & strong passwords, mailbox folders, Reply/Reply All/Forward, CC/BCC & attachments, and anti-phishing safety rules.',
      downloadUrl: 'media/docs/Beginner_Email_Guide.pdf',
      downloadLabel: 'Beginner Email Guide — Visual Primer (.PDF, 15.6 MB, 14 Pages) — illustrated diagrams & cheat sheet',
      reviewDocUrl: 'media/docs/Review_and_Quiz_Introduction_to_Email.docx',
      cheatSheetHeaders: ['Term / Button', 'Where to Find It', 'What It Does & How To Use It'],
      sections: [
        {
          icon: '📧',
          subheading: '1. What Is Email & Reading a Digital Home Address',
          body: '• Electronic Mail (Email): Instant digital letters that let you exchange messages, photos, videos, resumes, and documents over the internet in seconds instead of waiting days for a postal truck.\n• Popular Free Providers: Gmail (google.com), Outlook / Hotmail (microsoft.com), and Yahoo (yahoo.com).\n• 3 Parts of an Email Address (Annasmith@hotmail.com): (1) Username (Annasmith) — usually your first and last name; (2) The "@" ("at") symbol — the bridge connecting the person to their email company (press Shift + 2); (3) Provider (hotmail.com) — the apartment building where your digital mailbox lives.\n• Golden Formatting Rule: NEVER put spaces in an email address!'
        },
        {
          icon: '🔐',
          subheading: '2. Creating an Account, Strong Passwords & Phone Verification',
          body: '• Step 1 — Sign Up Form: Click "Create Account" or "Sign Up" and fill in your First Name, Last Name, and Birthdate.\n• Step 2 — Choose Your Username: Pick a clear, unique email username you can spell easily.\n• Step 3 — Strong Password ("The Padlock"): Mix letters with numbers and special characters (like ! or #) so strangers cannot guess it. Avoid weak passwords like "password" or "123456", and write yours down in a safe, private notebook at home.\n• Step 4 — Phone Verification ("The Key"): Email providers send a security Account Key / PIN to your cell phone by text message to unlock and protect your account.'
        },
        {
          icon: '🗂️',
          subheading: '3. Navigating Your Mailbox Folders',
          body: '• Inbox: Your front-door mailbox where all new incoming messages arrive. Bold text with a number like "Inbox (1)" shows unread mail.\n• Sent: Keeps a copy of every email you have already delivered — check here to confirm "Did my email really go through?"\n• Drafts: Stores unfinished messages you started writing and saved to finish later.\n• Spam / Junk: Automatically catches unwelcome advertisements and suspicious mail. Tip: Check Spam occasionally because important emails from a school or employer sometimes land there by mistake!\n• Trash & Custom Folders: Trash holds deleted messages temporarily (usually 30 days) so you can rescue accidents. You can also create custom folders like "Jobs", "School", or "Bank".'
        },
        {
          icon: '↩️',
          subheading: '4. Reading & Responding: Reply, Reply All & Forward',
          body: '• Reply (Single Arrow): Sends your answer ONLY to the one person who sent you the message.\n• Reply All (Double Arrow): Sends your answer to EVERYONE included on the original email. Warning: Be careful! Only use Reply All when everyone in the group needs to read your response.\n• Forward (Right Arrow): Sends a copy of a received email to someone brand new who was not on the original message (for example, sharing a job posting with a friend).'
        },
        {
          icon: '✍️',
          subheading: '5. Composing Messages: To, CC, BCC, Subject & Attachments',
          body: '• + Compose / New Message: Click top-left to open a blank email letter.\n• To, CC & BCC: "To" is the main receiver. "CC" (Carbon Copy) is an open group postcard where everyone sees the added person\'s email address. "BCC" (Blind Carbon Copy) is a private whisper where the added person\'s address stays completely hidden.\n• Subject & Body: Write a short 2–4 word Subject title (e.g., "Flower Picture - Ivan") — never leave Subject blank! In the large white Message Body, write a polite greeting, your message, and sign your name.\n• Attaching Files (Paperclip 📎): Click the Paperclip icon, select a saved photo or PDF from Desktop or Downloads, wait for it to load, and click the blue Send button.'
        },
        {
          icon: '🛡️',
          subheading: '6. Email Safety: Spam, Phishing & Viruses',
          body: '• Key Terms: Spam = unwelcome junk ads; Phishing = fake emails pretending to be your bank, Canada Post, or the government to trick you into clicking bad links or giving away passwords; Virus = harmful software often hidden in suspicious attachments.\n• 3 Phishing Red Flags: (1) Strange or mismatched sender address; (2) Fake emergency ("Your account is locked!"); (3) Mysterious link or unexpected attachment.\n• 4 Golden DO NOT Rules: (1) DO NOT open emails or unexpected attachments from unknown senders; (2) DO NOT click links if unsure where they go; (3) DO NOT reply to spam or buy what it advertises; (4) NEVER send private details — Social Insurance Number (SIN), banking passwords, or credit card numbers — over email!'
        }
      ],
      cheatSheet: [
        { physical: 'Email Address', name: 'name@provider.com', intent: 'Your unique digital address. Never put spaces in an email address!' },
        { physical: 'Inbox', name: 'Left sidebar menu', intent: 'Where all new incoming messages arrive (bold = unread).' },
        { physical: 'Compose', name: 'Top-left button (+)', intent: 'Opens a blank message window to write a new email.' },
        { physical: 'Sent / Drafts', name: 'Left sidebar menu', intent: 'Sent shows emails you sent; Drafts holds unfinished messages.' },
        { physical: 'Spam / Trash', name: 'Left sidebar menu', intent: 'Spam holds junk mail; Trash holds deleted emails temporarily.' },
        { physical: 'Reply', name: 'Single curved arrow', intent: 'Answers ONLY the person who sent you the email.' },
        { physical: 'Reply All', name: 'Double curved arrow', intent: 'Answers EVERYONE who received the original email.' },
        { physical: 'Forward', name: 'Right-pointing arrow', intent: 'Sends a copy of an email to a brand-new person.' },
        { physical: 'To / CC / BCC', name: 'Top lines of Compose box', intent: 'To: main recipient; CC: visible copy; BCC: hidden private copy.' },
        { physical: 'Subject', name: 'Line above message box', intent: 'Short 2–4 word title explaining your email topic.' },
        { physical: 'Paperclip Icon', name: 'Bottom/top of Compose box', intent: 'Attaches a photo, PDF, or Word document to your email.' },
        { physical: 'Email Safety', name: 'Security Rule', intent: 'Never click unknown links, open strange attachments, or email your SIN/passwords.' }
      ]
    },

    // ==========================================
    // 3. VIDEO SLOT (Empty Placeholder — Video Not Recorded Yet)
    // ==========================================
    videoLesson: {
      title: 'Introduction to Email Video Walkthrough',
      duration: '',
      videoUrl: '',
      description: 'The video walkthrough for Lecture 3 is not uploaded yet and will appear in this tab once recorded.',
      emptyTitle: 'Video Walkthrough Coming Soon',
      emptyNote: 'The video for Lecture 3 has not been recorded yet. Use the 14-Page Visual Presentation, Text Guide, Audio Vocabulary, and 15-Question Quiz to master every skill.',
      subtitlesAvailable: false
    },

    // ==========================================
    // 4. AUDIO SLOT (Audio Player / Pronunciation Slot)
    // ==========================================
    audioLesson: {
      title: 'Pronunciation & Audio Guidance: Email Vocabulary',
      duration: '2 min 10 sec',
      audioUrl: '',
      vocabulary: [
        { word: 'Electronic Mail', phonetic: 'E-lek-tron-ik Mayl', meaning: 'Digital letters, photos, and documents sent instantly over the internet' },
        { word: 'At Symbol (@)', phonetic: 'At Sim-bol', meaning: 'Connects your username to your email provider; type with Shift plus 2' },
        { word: 'Inbox', phonetic: 'In-boks', meaning: 'Main mailbox folder where all new incoming messages arrive' },
        { word: 'Drafts', phonetic: 'Drafts', meaning: 'Folder storing unfinished emails you started writing but have not sent' },
        { word: 'Sent Folder', phonetic: 'Sent Fol-der', meaning: 'Record of every email you have already delivered' },
        { word: 'Spam', phonetic: 'Spam', meaning: 'Junk advertising folder; check occasionally for misplaced school or job mail' },
        { word: 'Reply All', phonetic: 'Re-ply Awl', meaning: 'Sends your answer to every person included on the original email' },
        { word: 'Forward', phonetic: 'For-ward', meaning: 'Sends a copy of a received email to someone brand new' },
        { word: 'CC and BCC', phonetic: 'See-See and Bee-See-See', meaning: 'CC adds a visible recipient; BCC adds a hidden private recipient' },
        { word: 'Attachment', phonetic: 'At-tach-ment', meaning: 'Saved photo or PDF file added to your email using the Paperclip icon' },
        { word: 'Subject Line', phonetic: 'Sub-jekt Line', meaning: 'Short 2 to 4 word title explaining what your email is about' },
        { word: 'Phishing', phonetic: 'Fish-ing', meaning: 'Fake scam emails pretending to be a bank or government to steal passwords' }
      ],
      transcription: 'Listen carefully: "Electronic Mail", "At Symbol", "Inbox", "Drafts", "Sent Folder", "Spam", "Reply All", "Forward", "CC and BCC", "Attachment", "Subject Line", "Phishing". Practice repeating each word aloud.',
      speechPrompt: 'Welcome to Lesson 3: Introduction to Email, your digital post office. Every email address has a username, the at symbol, and a provider with no spaces. Check your Inbox for new messages, click Compose to write a letter with a short Subject, use the Paperclip icon to attach files, and never send your passwords or Social Insurance Number over email.'
    },

    // ==========================================
    // 5. STUDENT & LOGGED-IN USER MATERIALS (from media/docs/)
    //    NOTE: Teacher-exclusive Lesson_Plan_and_Teaching_Guide_Introduction_to_Email.docx is NEVER listed here.
    // ==========================================
    studentMaterials: [
      {
        id: 'mat3_pptx',
        type: 'presentation',
        badge: 'PPTX Presentation • 14 Slides',
        icon: '📊',
        title: 'Your Digital Post Office: Beginner Email Guide',
        description: 'Official 14-slide classroom deck covering email anatomy, account setup, folders, Reply/Forward, CC/BCC, attachments, and email safety.',
        file: 'media/docs/Beginner_Email_Guide.pptx',
        size: '17 MB',
        previewTab: 'presentation',
        previewMode: 'deck'
      },
      {
        id: 'mat3_pdf',
        type: 'pdf',
        badge: 'Visual Primer PDF • 14 Pages',
        icon: '📕',
        title: 'Beginner Email Guide — Visual Primer Handbook',
        description: 'Full-color 14-page illustrated visual guide with mailbox metaphors, compose diagrams, troubleshooting table, and master cheat sheet.',
        file: 'media/docs/Beginner_Email_Guide.pdf',
        size: '15.6 MB',
        previewTab: 'presentation',
        previewMode: 'pdf'
      },
      {
        id: 'mat3_review_docx',
        type: 'docx',
        badge: 'Review & Quiz DOCX',
        icon: '📝',
        title: 'Introduction to Email: Quick Review & Quiz',
        description: '9-point quick review guide plus the 15-question student assessment with complete answer explanations.',
        file: 'media/docs/Review_and_Quiz_Introduction_to_Email.docx',
        size: '843 KB',
        previewTab: 'text',
        previewMode: 'cheatsheet'
      }
    ],

    // ==========================================
    // 6. QUIZ (15 Questions from Official Review DOCX)
    // ==========================================
    quiz: {
      title: 'Module 3 Knowledge Check: Introduction to Email',
      timeLimitMinutes: 15,
      questions: [
        {
          id: 'm3_q1_email',
          type: 'radio',
          prompt: '1. What does the word "Email" stand for?',
          options: [
            { id: 'm3_1a', text: 'Easy Mail', icon: '✉️', isCorrect: false },
            { id: 'm3_1b', text: 'Electronic Mail', icon: '📧', isCorrect: true },
            { id: 'm3_1c', text: 'Express Magazine', icon: '📰', isCorrect: false },
            { id: 'm3_1d', text: 'Emergency Message', icon: '🚨', isCorrect: false }
          ],
          explanation: 'Email stands for Electronic Mail — sending digital messages, photos, and files over the internet.'
        },
        {
          id: 'm3_q2_at_symbol',
          type: 'radio',
          prompt: '2. In the email address "Annasmith@hotmail.com", what does the "@" symbol stand for?',
          options: [
            { id: 'm3_2a', text: '"And"', icon: '➕', isCorrect: false },
            { id: 'm3_2b', text: '"At" — connecting the person\'s name to their email provider', icon: '🌉', isCorrect: true },
            { id: 'm3_2c', text: '"Around"', icon: '🔄', isCorrect: false },
            { id: 'm3_2d', text: '"Account"', icon: '👤', isCorrect: false }
          ],
          explanation: 'The "@" symbol means "at" and links the username to the email provider (press Shift + 2 to type it).'
        },
        {
          id: 'm3_q3_valid_address',
          type: 'radio',
          prompt: '3. Which of the following is a valid, properly written email address?',
          options: [
            { id: 'm3_3a', text: 'anna smith @ gmail . com', icon: '🚫', isCorrect: false },
            { id: 'm3_3b', text: 'annasmith@gmail.com', icon: '✅', isCorrect: true },
            { id: 'm3_3c', text: 'annasmith#gmail', icon: '#️⃣', isCorrect: false },
            { id: 'm3_3d', text: 'www.annasmith.com', icon: '🌐', isCorrect: false }
          ],
          explanation: 'Valid email addresses have no spaces and follow the format username@provider.com.'
        },
        {
          id: 'm3_q4_password',
          type: 'radio',
          prompt: '4. When creating a new email password, what makes it strong and safe?',
          options: [
            { id: 'm3_4a', text: 'Using the word "password" or "123456"', icon: '🔓', isCorrect: false },
            { id: 'm3_4b', text: 'Combining letters with numbers and special characters that you can remember', icon: '🔐', isCorrect: true },
            { id: 'm3_4c', text: 'Leaving the password box empty', icon: '⬜', isCorrect: false },
            { id: 'm3_4d', text: 'Sharing your password with strangers', icon: '⚠️', isCorrect: false }
          ],
          explanation: 'Strong passwords mix letters, numbers, and special characters (such as ! or #) so strangers cannot guess them.'
        },
        {
          id: 'm3_q5_inbox',
          type: 'radio',
          prompt: '5. Which folder holds all the new messages that people send to you?',
          options: [
            { id: 'm3_5a', text: 'Sent', icon: '📤', isCorrect: false },
            { id: 'm3_5b', text: 'Inbox', icon: '📥', isCorrect: true },
            { id: 'm3_5c', text: 'Drafts', icon: '📝', isCorrect: false },
            { id: 'm3_5d', text: 'Trash', icon: '🗑️', isCorrect: false }
          ],
          explanation: 'New incoming emails arrive in your Inbox — bold text indicates unread messages.'
        },
        {
          id: 'm3_q6_sent',
          type: 'radio',
          prompt: '6. Where can you look to check if an email you wrote was actually sent out?',
          options: [
            { id: 'm3_6a', text: 'The Sent folder', icon: '📤', isCorrect: true },
            { id: 'm3_6b', text: 'The Spam folder', icon: '🚫', isCorrect: false },
            { id: 'm3_6c', text: 'The Recycle Bin', icon: '🗑️', isCorrect: false },
            { id: 'm3_6d', text: 'The Calculator', icon: '🧮', isCorrect: false }
          ],
          explanation: 'The Sent folder keeps a copy of every delivered message so you can confirm it went through.'
        },
        {
          id: 'm3_q7_drafts',
          type: 'radio',
          prompt: '7. What is stored in the "Drafts" folder?',
          options: [
            { id: 'm3_7a', text: 'Unfinished messages you started writing but have not sent yet', icon: '📝', isCorrect: true },
            { id: 'm3_7b', text: 'Unwelcome junk advertisements', icon: '📢', isCorrect: false },
            { id: 'm3_7c', text: 'Deleted messages from last year', icon: '🗑️', isCorrect: false },
            { id: 'm3_7d', text: 'Pictures from Google Images', icon: '🖼️', isCorrect: false }
          ],
          explanation: 'Drafts stores unfinished messages saved automatically so you can finish and send them later.'
        },
        {
          id: 'm3_q8_spam',
          type: 'radio',
          prompt: '8. Why is it a good idea to check your "Spam" folder occasionally?',
          options: [
            { id: 'm3_8a', text: 'Because important emails (from a school or employer) sometimes get placed there by mistake', icon: '🏫', isCorrect: true },
            { id: 'm3_8b', text: 'To buy everything advertised in junk mail', icon: '🛒', isCorrect: false },
            { id: 'm3_8c', text: 'To delete your computer\'s operating system', icon: '💻', isCorrect: false },
            { id: 'm3_8d', text: 'Spam is where new contacts live', icon: '📒', isCorrect: false }
          ],
          explanation: 'Legitimate messages from schools, clinics, or employers can occasionally be filtered into Spam by mistake.'
        },
        {
          id: 'm3_q9_reply_vs_all',
          type: 'radio',
          prompt: '9. What is the difference between "Reply" and "Reply All"?',
          options: [
            { id: 'm3_9a', text: '"Reply" sends your answer only to the original sender; "Reply All" sends your answer to everyone on the message', icon: '↩️', isCorrect: true },
            { id: 'm3_9b', text: '"Reply All" deletes the email', icon: '🗑️', isCorrect: false },
            { id: 'm3_9c', text: '"Reply" forwards the email to your bank', icon: '🏦', isCorrect: false },
            { id: 'm3_9d', text: 'There is no difference', icon: '⚖️', isCorrect: false }
          ],
          explanation: 'Reply goes only to the original sender, whereas Reply All sends your answer to every recipient on the thread.'
        },
        {
          id: 'm3_q10_forward',
          type: 'radio',
          prompt: '10. Which button do you click if you want to send an email you received to a brand-new person?',
          options: [
            { id: 'm3_10a', text: 'Forward', icon: '➡️', isCorrect: true },
            { id: 'm3_10b', text: 'Drafts', icon: '📝', isCorrect: false },
            { id: 'm3_10c', text: 'Spam', icon: '🚫', isCorrect: false },
            { id: 'm3_10d', text: 'Undo', icon: '↩️', isCorrect: false }
          ],
          explanation: 'Forward sends a copy of a received message to a new recipient who was not part of the original email.'
        },
        {
          id: 'm3_q11_cc_bcc',
          type: 'radio',
          prompt: '11. When composing a new email, what is the difference between "CC" and "BCC"?',
          options: [
            { id: 'm3_11a', text: 'In CC, everyone can see the added person\'s email address; in BCC, the added person\'s address stays hidden', icon: '👥', isCorrect: true },
            { id: 'm3_11b', text: 'CC sends a paper letter; BCC sends a text message', icon: '✉️', isCorrect: false },
            { id: 'm3_11c', text: 'BCC deletes the attachment', icon: '📎', isCorrect: false },
            { id: 'm3_11d', text: 'CC is only for bank passwords', icon: '🔑', isCorrect: false }
          ],
          explanation: 'CC (Carbon Copy) is visible to everyone on the message; BCC (Blind Carbon Copy) hides the recipient\'s email address.'
        },
        {
          id: 'm3_q12_subject',
          type: 'radio',
          prompt: '12. What should you type into the "Subject" box when writing a new email?',
          options: [
            { id: 'm3_12a', text: 'A short description (2–4 words) telling the receiver what the email is about', icon: '🏷️', isCorrect: true },
            { id: 'm3_12b', text: 'Your Social Insurance Number (SIN)', icon: '🚫', isCorrect: false },
            { id: 'm3_12c', text: 'Your home street address and phone PIN', icon: '🏠', isCorrect: false },
            { id: 'm3_12d', text: 'Nothing—always leave it empty', icon: '⬜', isCorrect: false }
          ],
          explanation: 'The Subject line gives a brief 2–4 word headline explaining the purpose of your email.'
        },
        {
          id: 'm3_q13_paperclip',
          type: 'radio',
          prompt: '13. Which icon do you click to add a saved photo or PDF document to your email?',
          options: [
            { id: 'm3_13a', text: 'The Paperclip icon (Attach)', icon: '📎', isCorrect: true },
            { id: 'm3_13b', text: 'The Trash Can icon', icon: '🗑️', isCorrect: false },
            { id: 'm3_13c', text: 'The Magnifying Glass icon', icon: '🔍', isCorrect: false },
            { id: 'm3_13d', text: 'The Volume Speaker icon', icon: '🔊', isCorrect: false }
          ],
          explanation: 'The Paperclip icon attaches saved photos, PDFs, or documents from your computer.'
        },
        {
          id: 'm3_q14_phishing',
          type: 'radio',
          prompt: '14. What is "Phishing"?',
          options: [
            { id: 'm3_14a', text: 'An outdoor sport at the lake', icon: '🎣', isCorrect: false },
            { id: 'm3_14b', text: 'Fake emails designed to trick you into clicking a bad link or giving away private information like passwords', icon: '🚨', isCorrect: true },
            { id: 'm3_14c', text: 'Organizing your inbox into folders', icon: '📁', isCorrect: false },
            { id: 'm3_14d', text: 'Signing out of your email account', icon: '🚪', isCorrect: false }
          ],
          explanation: 'Phishing is a deceptive scam email pretending to be a trusted organization to steal passwords or sensitive details.'
        },
        {
          id: 'm3_q15_safety',
          type: 'radio',
          prompt: '15. Which of the following is an important Email Safety rule?',
          options: [
            { id: 'm3_15a', text: 'Never give private information like your banking password or Social Insurance Number (SIN) over email', icon: '🛡️', isCorrect: true },
            { id: 'm3_15b', text: 'Always click every link in emails from strangers', icon: '⚠️', isCorrect: false },
            { id: 'm3_15c', text: 'Open every unexpected attachment right away', icon: '🦠', isCorrect: false },
            { id: 'm3_15d', text: 'Reply to junk emails with your credit card number', icon: '💳', isCorrect: false }
          ],
          explanation: 'Never share SIN numbers, passwords, or banking details over email — real institutions never ask for them that way.'
        }
      ]
    },

    // ==========================================
    // 7. TEACHER-EXCLUSIVE NOTES & FULL VERBATIM SCRIPT
    //    (HIDDEN FROM STUDENTS! Rendered ONLY for authenticated Teachers & Admin)
    // ==========================================
    teacherNotes: {
      teacherExclusiveDoc: {
        title: 'Lesson Plan & Teaching Guide — Introduction to Email (.DOCX)',
        file: 'media/docs/Lesson_Plan_and_Teaching_Guide_Introduction_to_Email.docx',
        size: '849 KB',
        badge: '🔒 Teacher-Exclusive Script',
        description: 'Exclusive instructor handbook with 7-block verbatim delivery script, cognitive metaphors, hands-on picture attachment lab, and 5 troubleshooting scenarios.'
      },
      courseInfo: {
        audience: 'Adult learners, newcomers, and seniors with beginner digital literacy and developing English proficiency (CLB 1–3 friendly).',
        duration: '90–120 Minutes (45–50 mins guided interactive demonstration / 45–60 mins hands-on practical lab drills).',
        languageLevel: 'CLB 1–3 Friendly • Plain, supportive English with projector modeling',
        equipment: 'Instructor projector, individual Windows computers with internet access, training email accounts (or cell phones if creating personal accounts), printed student reference cheat-sheets.'
      },
      learningGoal: 'Guide learners to understand Electronic Mail and providers (Gmail, Outlook, Yahoo), read the three parts of an email address (name@provider.com), navigate Inbox/Sent/Drafts/Spam/Trash/Folders, distinguish Reply vs. Reply All vs. Forward, compose emails with To/CC/BCC/Subject/Attachments, and practice core anti-phishing safety rules.',
      methodologyTips: [
        'The "Say – Show – Do – Check" Protocol: State the task in simple English, demonstrate the click twice on the overhead projector while pointing clearly to the UI element, instruct students to do it, and walk around immediately to check every screen before advancing.',
        'Universal Cognitive Anchors & Metaphors: Email = instant digital letters; Email address (annasmith@hotmail.com) = person\'s name + "@" bridge + apartment building; Inbox/Drafts/Sent/Trash/Spam = front door mailbox, desk notepad, receipt box, wastebasket, and junk flyer bin; CC = open group postcard vs. BCC = private whisper.',
        'Low-Stress Environment: Reassure learners — "You cannot break the email system by clicking the wrong folder."',
        'Instructor Etiquette: Keep hands off the student\'s mouse — point with a finger or pen and guide verbally so learners build independent muscle memory.'
      ],
      scriptBlocks: [
        {
          title: 'Block 1: Welcome, What is Email & Email Address Anatomy',
          duration: '12 Minutes',
          objective: 'Understand what Email is, recognize major providers, and read the three parts of an email address.',
          script: '"Good morning, everyone! Welcome back to computer class at Welcome Place! Make yourself comfortable and relax your hands. Today we learn how to send and receive messages anywhere in the world in just one second: Email (which stands for Electronic Mail). With email, you can send messages, photos, videos, and important documents like resumes or government forms. Popular free email providers include Gmail, Outlook (Hotmail), and Yahoo. Look at Annasmith@hotmail.com: (1) Annasmith is the username; (2) @ is pronounced \'at\' and connects the person to their email company; (3) hotmail.com is the email provider. Every email address has NO spaces anywhere—if you miss even one letter or dot, the letter cannot be delivered!"',
          teacherActions: [
            'Write the three parts of Annasmith@hotmail.com clearly on the board or projector.',
            'Show students how to hold Shift + 2 to type the @ symbol.'
          ]
        },
        {
          title: 'Block 2: Creating an Email Account & Strong Passwords',
          duration: '15 Minutes',
          objective: 'Understand the registration steps, strong password rules, and cell phone verification (Account Key / PIN).',
          script: '"When you sign up for a new email account (for example on Yahoo, Gmail, or Outlook): 1. Click Mail and then click Sign Up (or Create Account). 2. Fill in First name, Last name, your Email address username, and Birth Month, Day, Year. 3. Create a Strong Password: choose a password you will remember, and include numbers or special characters (like ! or #) so strangers cannot guess it. Write it down in a safe private notebook at home! 4. Verify Your Phone Number: email companies send a security Account Key / PIN by text message. Type that PIN into the verification box, click Let\'s get started, and click Skip setup if asked to connect social media accounts."',
          teacherActions: [
            'If students already use pre-created Welcome Place training accounts, walk through these slides as a visual guide for creating personal or family accounts at home.',
            'Remind learners never to share passwords aloud or leave them on sticky notes in the classroom.'
          ]
        },
        {
          title: 'Block 3: Navigating Your Mailbox Folders',
          duration: '15 Minutes',
          objective: 'Identify and understand Inbox, Drafts, Sent, Spam, Trash, and custom Folders.',
          script: '"Look at the left side of the email screen on my projector. (1) Inbox: Your main mailbox! Every new message arrives here. Bold text like Inbox (1) shows unread mail. (2) Sent: Keeps a copy of every email you have already sent out—great for checking \'Did my email really go through?\' (3) Drafts: Saves unfinished messages you started writing but haven\'t sent yet. (4) Trash: Any deleted message moves here temporarily (usually 30 days) before disappearing forever, so you can rescue accidents! (5) Spam (or Junk): Unwelcome ads or suspicious messages—check Spam occasionally in case an important email from a school or employer landed there by mistake! (6) Folders: Create your own labeled folders like Jobs, School, or Bank."',
          teacherActions: [
            'Demonstrate opening a bold unread message and returning to Inbox.',
            'Highlight where Spam/Junk sits in the left menu (sometimes under "More").'
          ]
        },
        {
          title: 'Block 4: Reading & Responding — Reply, Reply All & Forward',
          duration: '12 Minutes',
          objective: 'Distinguish between Reply, Reply All, and Forward.',
          script: '"Once you open a message and read it, look at the three arrow buttons at the bottom or top of the message: Reply sends your answer ONLY to the single person who sent you the message. Reply All sends your answer to EVERY person included on the original message—be careful: only use Reply All when everyone in the group needs to read your answer! Forward sends a copy of the message to someone new who was not part of the original email (for example, forwarding a job posting to a friend)."',
          teacherActions: [
            'Point out the single arrow (Reply) vs. double arrow (Reply All) vs. right arrow (Forward).',
            'Give a concrete classroom example of when NOT to press Reply All.'
          ]
        },
        {
          title: 'Block 5: Composing & Sending a New Email — To, CC, BCC, Subject & Attachments',
          duration: '18 Minutes',
          objective: 'Write and send a complete email with To, CC/BCC, Subject, Body, and a file/picture attachment.',
          script: '"Ready to write a brand-new message? Click the Compose (or New Message) button in the top-left corner. (1) To: type the exact email address of the receiver. (2) CC / BCC (Optional): CC (Carbon Copy) adds another person and everyone can see their email address; BCC (Blind Carbon Copy) sends a copy whose address stays hidden from everyone else! (3) Subject: type a short 2–4 word description like \'Flower Picture - Ivan\' or \'Class Question\'—never leave Subject blank! (4) Message Body: click the large white space, type a polite greeting like \'Hello,\', your message, and your name. (5) Paperclip icon: click it to attach a saved picture or PDF, wait for it to load, and click the blue Send button!"',
          teacherActions: [
            'Check that every student types a Subject line before hitting Send.',
            'Wait until the attachment progress bar finishes before clicking Send.'
          ]
        },
        {
          title: 'Block 6: Email Safety — Spam, Phishing & Viruses',
          duration: '15 Minutes',
          objective: 'Protect personal data by recognizing Spam, Phishing scams, and dangerous attachments.',
          script: '"Email is wonderful, but we must stay safe from online scams. Spam is unwelcome junk email advertising or selling something. Phishing is fake emails pretending to be your bank, Canada Post, or the government, designed to trick you into clicking a link or giving away passwords or money. A Virus is a harmful computer program hidden inside suspicious attachments. Remember the Golden Rules — DO NOT: (1) DO NOT open suspicious emails from unknown senders; (2) DO NOT click links if you are unsure where they go; (3) DO NOT open unexpected attachments; (4) DO NOT ever send private information—such as your Social Insurance Number (SIN), banking passwords, or credit card numbers—over email!"',
          teacherActions: [
            'Show Red Flag 1 (strange sender), Red Flag 2 (false urgency "Account locked!"), and Red Flag 3 (mysterious link/attachment).',
            'Have students repeat the rule about never emailing SIN or banking PINs.'
          ]
        },
        {
          title: 'Block 7: Guided Hands-On Student Lab Practice — Send a Picture',
          duration: '25–30 Minutes',
          objective: 'Practice saving an image from the web and sending it as an email attachment.',
          script: '"Now it is your turn! Step 1: Open your browser, go to Google Images, and search for flower. Step 2: Right-click a flower picture you like, click Save image as..., choose Desktop or Downloads, name it flower, and click Save. Step 3: Switch to your Email tab and click Compose. Step 4: Type the instructor\'s email address in To. Step 5: In Subject, type Flower Practice - [Your Name]. Step 6: Click the Paperclip (Attach) icon, find your flower picture on Desktop or Downloads, and attach it. Step 7: Type a polite greeting and your full name in the message body. Step 8: Double-check the address, subject, and attachment, then click Send!"',
          teacherActions: [
            'Write the classroom instructor email address clearly on the whiteboard (e.g., ajuangco@hotmail.com or class instructor address).',
            'Verify each student attaches the file successfully without taking over their mouse.'
          ]
        }
      ],
      practiceTracksTitle: '🧪 Guided Hands-On Student Lab Mission: Send a Picture (Block 7)',
      practiceTracks: [
        { track: 'Phase 1: Find & Save Image', tool: 'Web Browser & Google Images', skill: 'Search, Right-Click & Save As', focus: 'Search "flower" in Google Images, right-click a photo, choose Save image as..., save as "flower" to Desktop or Downloads' },
        { track: 'Phase 2: Compose & Address', tool: 'Email Compose Window', skill: 'To & Subject (2–4 Words)', focus: 'Switch to Email tab, click Compose, enter instructor address in To, type "Flower Practice - [Your Name]" in Subject' },
        { track: 'Phase 3: Attach Photo', tool: 'Paperclip Icon (📎)', skill: 'File Picker Navigation', focus: 'Click Paperclip, select Desktop or Downloads in left sidebar, attach "flower" image and wait for upload' },
        { track: 'Phase 4: Greeting, Review & Send', tool: 'Message Body & Send Button', skill: 'Polite Formatting & Verification', focus: 'Type a polite greeting and full name, double-check To/Subject/Attachment, and click Send' }
      ],
      classroomExercises: [
        'Block 1: Welcome, What is Email & Email Address Anatomy (12 min) — Providers & username@provider.com.',
        'Block 2: Creating an Email Account & Strong Passwords (15 min) — Sign-up form, strong passwords, SMS PIN verification.',
        'Block 3: Navigating Your Mailbox Folders (15 min) — Inbox, Sent, Drafts, Trash, Spam, and custom Folders.',
        'Block 4: Reading & Responding (12 min) — Reply vs. Reply All vs. Forward.',
        'Block 5: Composing & Sending a New Email (18 min) — To, CC vs. BCC, Subject, Body & Paperclip attachments.',
        'Block 6: Email Safety (15 min) — Spam, Phishing red flags, Viruses & Golden DO NOT rules.',
        'Block 7: Guided Hands-On Student Lab Practice (25–30 min) — 8-step "Send a Picture" flower attachment mission.'
      ],
      troubleshooting: [
        '"Address not found" bounce-back error: Student typed a space, comma instead of a dot, or forgot @ — Open the Sent folder, check the spelling of the To address character-by-character, and resend.',
        'Student cannot find the @ symbol on keyboard: Unfamiliar with Shift + number key — Point to the Shift key (hold down) + the number 2 key at the top of the keyboard.',
        'Student accidentally clicked "Reply All" on a group email: Confusion between Reply and Reply All — Point out the single arrow (Reply) vs. double arrow (Reply All) and explain when to use each.',
        'Attachment button cannot locate the saved flower picture: Picture saved to Downloads instead of Desktop — In the file picker popup window, click Downloads (or Desktop) on the left sidebar to find the image.',
        'Important class email is missing from Inbox: Filtered automatically into Spam/Junk — Click Spam (or More -> Spam) on the left menu, open the message, and click "Not Spam".'
      ],
      verbatimScriptHighlights: [
        {
          block: 'Block 1 — Email Address Rule',
          quote: '"Every email address has three parts—and NO spaces anywhere! If you miss even one letter or dot in an email address, the letter cannot be delivered!"'
        },
        {
          block: 'Block 5 — CC vs. BCC Metaphor',
          quote: '"CC is an open group postcard where everyone sees everyone\'s address; BCC is a private whisper where hidden recipients stay invisible to everyone else."'
        },
        {
          block: 'Block 6 — Golden Safety Rule',
          quote: '"DO NOT ever send private information—such as your Social Insurance Number (SIN), banking passwords, or credit card numbers—over email!"'
        }
      ]
    }
  },
  {
    id: 'mod_word',
    code: 'MOD04_WORD',
    title: 'Introduction to Microsoft Word',
    subtitle: 'Your Digital Typewriter & Art Studio: blank documents, Save vs. Save As, Cut/Copy/Paste, Undo/Redo, formatting, spell check, page numbers, and printing.',
    icon: '📝',
    badge: 'Module 4 • Beginner',
    tags: ['MS Word', 'Cut / Copy / Paste', 'Formatting', 'Spell Check & Print'],

    presentationMeta: {
      pptxUrl: 'media/docs/Microsoft_Word_Visual_Guide.pptx',
      pptxLabel: 'Introduction to Microsoft Word — Visual Playbook (.PPTX, 13 Slides)',
      pdfUrl: 'media/docs/Microsoft_Word_Visual_Guide.pdf',
      pdfLabel: 'Introduction to Microsoft Word — Visual Primer (.PDF, 13 Pages)',
      pdfPages: 13
    },

    // ==========================================
    // 1. PRESENTATION (13 Visual Slides from Microsoft_Word_Visual_Guide)
    // ==========================================
    presentation: [
      {
        slideNumber: 1,
        image: 'media/slides/mod4/slide-01.png',
        title: 'Teaching Microsoft Word: The Instructor\'s Playbook',
        speech: 'Slide 1: Teaching Microsoft Word. Welcome to Lesson 4: Introduction to Microsoft Word, a comprehensive visual guide to creating, formatting, and saving documents with zero stress.'
      },
      {
        slideNumber: 2,
        image: 'media/slides/mod4/slide-02.png',
        title: 'Software to Real-World Mapping Matrix',
        speech: 'Slide 2: Software to Real-World Mapping Matrix. Think of Microsoft Word as a digital typewriter and art studio where mistakes cost zero ink and zero wasted paper. The Ribbon tabs at the top work like labeled wooden tool drawers. And Undo and Redo act like a time machine dial turning backward and forward.'
      },
      {
        slideNumber: 3,
        image: 'media/slides/mod4/slide-03.png',
        title: 'Anatomy of the Microsoft Word Window',
        speech: 'Slide 3: Anatomy of the Microsoft Word Window. Callout 1 is The Tabs across the top, such as File, Home, Insert, and Review. Callout 2 is The Ribbon, holding the tools inside the opened drawer. Callout 3 is The Cursor, the blinking vertical line showing exactly where letters will appear when you type. Use the Enter key for a new line and the Arrow keys to move around words.'
      },
      {
        slideNumber: 4,
        image: 'media/slides/mod4/slide-04.png',
        title: 'Document File Operations: Save As, Save & Open',
        speech: 'Slide 4: Document File Operations. Use File, then Save As, the very first time you save a new document or want a second version with a new name on Desktop or Documents. Once your file has a name, click the floppy disk icon or press Control S to Save updates quickly. Tomorrow, click File then Open to return to your saved letter. Remember: save early, save often!'
      },
      {
        slideNumber: 5,
        image: 'media/slides/mod4/slide-05.png',
        title: 'Text Editing Operations: Cut, Copy & Paste',
        speech: 'Slide 5: Text Editing Operations, Cut, Copy, and Paste. Remember the critical rule: Highlight or select your words first by dragging across them. Cut, Control X, works like scissors, removing the original words to move them elsewhere. Copy, Control C, works like a photocopier, leaving the original intact and making a duplicate. Paste, Control V, works like glue, placing the stored text at your cursor.'
      },
      {
        slideNumber: 6,
        image: 'media/slides/mod4/slide-06.png',
        title: 'Document Recovery: Undo & Redo Operations',
        speech: 'Slide 6: Document Recovery, Undo and Redo Operations. If you accidentally delete a sentence or make a mistake, click the Undo curved arrow pointing left or press Control Z—your time machine backward. If you undid something by accident, click Redo or press Control Y to bring it right back.'
      },
      {
        slideNumber: 7,
        image: 'media/slides/mod4/slide-07.png',
        title: 'Formatting Documents: Indenting, Lists & Alignment',
        speech: 'Slide 7: Formatting Documents, Indenting, Lists, and Alignment. Press the Tab key on the left side of your keyboard to push the first line of a new paragraph neatly to the right. Under the Home tab, use Bullets for lists or Numbering for step-by-step instructions. Use Align Left for standard letters, Center for titles, Align Right for dates, and Justify for even newspaper-style edges.'
      },
      {
        slideNumber: 8,
        image: 'media/slides/mod4/slide-08.png',
        title: 'Font Toolkit: Text Styling & Formatting',
        speech: 'Slide 8: Font Toolkit, Text Styling and Formatting. Under the Home tab, change your font style such as Calibri and set font size to 12, the standard readable size for business letters and resumes. Click Bold B for thick dark headings, Italic I to slant words, Underline U for titles, Text Highlight Color to mark key phrases, and Font Color to change the ink color.'
      },
      {
        slideNumber: 9,
        image: 'media/slides/mod4/slide-09.png',
        title: 'Document Editing: Find, Replace & Spell Check',
        speech: 'Slide 9: Document Editing, Find, Replace, and Spell Check. Press Control F to Find any word inside your document, or Control H to Replace a word everywhere in one click. For Spell Check, a red wavy line marks a possible spelling mistake and a blue or green line marks a grammar suggestion. Right-click the word to choose the correction, or click Ignore for names.'
      },
      {
        slideNumber: 10,
        image: 'media/slides/mod4/slide-10.png',
        title: 'The Insert Tab: Page Architecture & Printing',
        speech: 'Slide 10: The Insert Tab, Page Architecture and Printing. Use the Insert tab to add a repeating Header at the top, a Footer at the bottom, and automatic Page Numbers—remember to click the red Close Header button when finished. Before printing, click File then Print and always check Print Preview on the right side so you avoid wasting paper and ink.'
      },
      {
        slideNumber: 11,
        image: 'media/slides/mod4/slide-11.png',
        title: 'Troubleshooting: If This → Then That Diagnostic Decision Tree',
        speech: 'Slide 11: Quick Troubleshooting Guide. If typing replaces highlighted text, press Undo Control Z immediately. If you cannot type in the main page because it looks faded grey, you are in Header mode—double-click the middle white area. If Ribbon buttons disappeared, click the Home tab and click the small pushpin icon. If a red line appears under your name, right-click and select Ignore All.'
      },
      {
        slideNumber: 12,
        image: 'media/slides/mod4/slide-12.png',
        title: 'Mission Checklist',
        speech: 'Slide 12: Hands-On Mission Checklist. Step 1: Open a Blank Document. Step 2: Save As to Desktop with your name. Step 3: Type your name in Bold, Size 18, Center Aligned, and Blue font. Step 4: Press Enter twice, switch to Align Left, Size 12, and Black. Step 5: Add a Bulleted list of three skills. Step 6: Fix a misspelled word by right-clicking. Step 7: Practice Copy, Paste, and Undo. Step 8: Insert Page Number at the bottom. Step 9: Check Print Preview and press Control S to save.'
      },
      {
        slideNumber: 13,
        image: 'media/slides/mod4/slide-13.png',
        title: 'The Universal Student Cheat-Sheet',
        speech: 'Slide 13: The Universal Student Cheat-Sheet. Remember your four core keyboard shortcuts: Control S to Save, Control X, C, and V for Cut, Copy, and Paste, Control Z for Undo, and Control F or H for Find and Replace. And use Save As, Alignment and Bullets, Bold, Italic, Underline, Spell Check, and Print Preview to create clean, professional documents.'
      }
    ],

    // ==========================================
    // 2. TEXT LESSON & ILLUSTRATED VISUAL PRIMER
    // ==========================================
    textLesson: {
      heading: 'Introduction to Microsoft Word — Visual Primer & Study Guide',
      summary: 'Complete illustrated handbook based on the 13-page Microsoft Word Visual Guide and "Comprehensive Review & Quiz: Introduction to Microsoft Word". Master blank documents, Save vs. Save As, Cut/Copy/Paste, Undo/Redo, formatting, spell check, Find & Replace, page numbers, headers/footers, and Print Preview.',
      downloadUrl: 'media/docs/Microsoft_Word_Visual_Guide.pdf',
      downloadLabel: 'Introduction to Microsoft Word — Visual Primer (.PDF, 11.8 MB, 13 Pages) — illustrated diagrams & cheat sheet',
      reviewDocUrl: 'media/docs/Review_and_Quiz_Introduction_to_Microsoft_Word.docx',
      cheatSheetHeaders: ['Tool / Shortcut', 'Location / Keys', 'What It Does & How To Use It'],
      sections: [
        {
          icon: '📝',
          subheading: '1. What Is Microsoft Word, Window Anatomy & Blank Documents',
          body: '• Microsoft Word (MS Word): A word processing program made by Microsoft for creating, editing, formatting, and saving resumes, cover letters, school essays, and reports. Unlike paper, mistakes cost zero ink and zero wasted sheets.\n• Starting a Blank Page: Double-click the blue W icon, then click File -> New -> Blank document.\n• Tabs & The Ribbon: Top tabs (File, Home, Insert, Layout, Review, View) act like labeled tool drawers opening groups of buttons on the Ribbon.\n• Cursor & Navigation: The blinking vertical line is your Cursor — Enter moves down to a new line, and Arrow keys move around existing words.'
        },
        {
          icon: '💾',
          subheading: '2. Saving Your Work: Save As, Save & Open',
          body: '• Why Save Often: Unless cloud auto-save is active, unsaved typing disappears if the computer turns off.\n• Save As (File -> Save As): Use the VERY FIRST time you save a document to pick a folder (Desktop or Documents) and file name, or when saving a second copy with a new name (e.g., "Resume_Version2").\n• Save (Floppy Disk Icon / Ctrl + S): Quickly updates your already-named file with new changes.\n• Open (File -> Open): Reopens a saved document tomorrow so you can keep working.'
        },
        {
          icon: '✂️',
          subheading: '3. Editing Essentials: Highlight, Cut, Copy, Paste & Undo/Redo',
          body: '• Highlight (Select) First: Hold down the left mouse button and drag across words until they turn grey/blue before editing.\n• Copy (Ctrl + C): Photocopier — keeps original words in place and duplicates them to memory.\n• Cut (Ctrl + X): Scissors — removes original words from their spot so you can move them.\n• Paste (Ctrl + V): Glue — click your new target location and insert the copied or cut text.\n• Undo (Ctrl + Z) & Redo (Ctrl + Y): Left curved arrow (Undo) reverses your last mistake immediately; right curved arrow (Redo) restores what you undid.'
        },
        {
          icon: '📐',
          subheading: '4. Paragraph Structure: Tab/Indent, Bullets/Numbering & Alignment',
          body: '• Tab & Indent: Press the Tab key once to indent the first line of a paragraph, or use Increase/Decrease Indent on the Home tab.\n• Bullets & Numbering (Home -> Paragraph): Use Bullets (•) for resumes or grocery lists, and Numbering (1, 2, 3) for ordered step-by-step instructions.\n• Text Alignment (Home -> Paragraph): Align Left (standard letters), Center (document titles), Align Right (dates on formal letters), and Justify (straight newspaper-style left and right edges).'
        },
        {
          icon: '🎨',
          subheading: '5. Styling Text: Fonts, Size 12 pt, Bold/Italic/Underline, Highlight & Color',
          body: '• Font Family & Size (Home -> Font): Pick a clean handwriting style (such as Calibri or Times New Roman). Size 12 pt is the standard readable size for business letters and resumes.\n• Bold (B): Makes letters thicker and darker for headings.\n• Italic (I): Slants letters sideways for emphasis.\n• Underline (U): Draws a clean line underneath words.\n• Text Highlight Color & Font Color: Highlight paints bright yellow (or another color) behind text; Font Color ("A" with colored bar) changes the ink color itself.'
        },
        {
          icon: '🖨️',
          subheading: '6. Proofing, Page Layout & Printing: Spell Check, Find/Replace & Print Preview',
          body: '• Spell Check: Red wavy underline = possible spelling mistake; blue or green line = grammar/spacing suggestion. Right-click the underlined word to choose a fix (or click "Ignore All" for names).\n• Find & Replace: Press Ctrl + F to locate any word; press Ctrl + H to swap a word across the whole document in one click.\n• Insert Tab (Page Numbers, Headers & Footers): Insert repeating top Headers, bottom Footers, and automatic Page Numbers, then click "Close Header and Footer" (or double-click the main white page) to return.\n• Print Preview (File -> Print): Always inspect how pages look on screen before printing to avoid wasting paper and ink.'
        }
      ],
      cheatSheet: [
        { physical: 'Blank Document', name: 'File -> New -> Blank document', intent: 'Starts a fresh white page for typing.' },
        { physical: 'Save As', name: 'File -> Save As', intent: 'Saves a new file with a name and folder location for the first time.' },
        { physical: 'Save', name: 'Floppy Disk icon / Ctrl + S', intent: 'Updates changes to an already named file.' },
        { physical: 'Cut / Copy / Paste', name: 'Ctrl + X / Ctrl + C / Ctrl + V', intent: 'Moves (Cut), duplicates (Copy), and inserts (Paste) highlighted text.' },
        { physical: 'Undo / Redo', name: 'Curved Arrows top-left / Ctrl + Z', intent: 'Reverses (Undo) or restores (Redo) your last action.' },
        { physical: 'Tab / Indent', name: 'Tab key / Increase Indent icon', intent: 'Moves the first line or entire paragraph away from the left margin.' },
        { physical: 'Bullets & Numbers', name: 'Home Tab -> Paragraph section', intent: 'Creates neat bulleted (•) or numbered (1, 2, 3) lists.' },
        { physical: 'B / I / U', name: 'Home Tab -> Font section', intent: 'Makes highlighted text Bold, Italic, or Underlined.' },
        { physical: 'Text Alignment', name: 'Home Tab -> Paragraph section', intent: 'Aligns text Left, Center, Right, or Justified (even edges).' },
        { physical: 'Spell Check', name: 'Right-click red/blue line', intent: 'Suggests correct spelling and grammar fixes.' },
        { physical: 'Find & Replace', name: 'Ctrl + F / Ctrl + H', intent: 'Searches for a word (Find) or swaps it throughout the document (Replace).' },
        { physical: 'Page Number & Header', name: 'Insert Tab', intent: 'Adds automatic page numbers and repeating top/bottom text.' },
        { physical: 'Print Preview', name: 'File -> Print', intent: 'Shows how your document will look on paper before printing.' }
      ]
    },

    // ==========================================
    // 3. VIDEO SLOT (Empty Placeholder — Video Not Recorded Yet)
    // ==========================================
    videoLesson: {
      title: 'Introduction to Microsoft Word Video Walkthrough',
      duration: '',
      videoUrl: '',
      description: 'The video walkthrough for Lecture 4 is not uploaded yet and will appear in this tab once recorded.',
      emptyTitle: 'Video Walkthrough Coming Soon',
      emptyNote: 'The video for Lecture 4 has not been recorded yet. Use the 13-Page Visual Presentation, Text Guide, Audio Vocabulary, and 15-Question Quiz to master every skill.',
      subtitlesAvailable: false
    },

    // ==========================================
    // 4. AUDIO SLOT (Audio Player / Pronunciation Slot)
    // ==========================================
    audioLesson: {
      title: 'Pronunciation & Audio Guidance: Microsoft Word Vocabulary',
      duration: '2 min 15 sec',
      audioUrl: '',
      vocabulary: [
        { word: 'Microsoft Word', phonetic: 'My-kro-soft Wurd', meaning: 'Word processing program used to type and save resumes, letters, and essays' },
        { word: 'The Ribbon', phonetic: 'The Rib-bon', meaning: 'Top strip of tool buttons organized under tabs like Home, Insert, and Review' },
        { word: 'Cursor', phonetic: 'Cur-sor', meaning: 'Blinking vertical line showing where typed letters will appear on the page' },
        { word: 'Save As', phonetic: 'Sayv Az', meaning: 'Command used the first time to give a file its name and folder location' },
        { word: 'Cut and Paste', phonetic: 'Kut and Payst', meaning: 'Control X and Control V to remove highlighted text and move it elsewhere' },
        { word: 'Copy', phonetic: 'Kop-ee', meaning: 'Control C to duplicate highlighted text without removing the original' },
        { word: 'Undo', phonetic: 'Un-doo', meaning: 'Control Z or left curved arrow that immediately reverses your last mistake' },
        { word: 'Indent', phonetic: 'In-dent', meaning: 'Pressing the Tab key to push the first line of a paragraph to the right' },
        { word: 'Bullets', phonetic: 'Bul-lets', meaning: 'Dots or symbols in the Paragraph group used to organize clear lists' },
        { word: 'Alignment', phonetic: 'A-lyne-ment', meaning: 'Positioning text Left, Center, Right, or Justified between page margins' },
        { word: 'Spell Check', phonetic: 'Spel Chek', meaning: 'Red wavy underlines showing spelling mistakes; right-click to fix' },
        { word: 'Print Preview', phonetic: 'Print Pree-vyoo', meaning: 'Screen under File Print showing how pages will look on paper before printing' }
      ],
      transcription: 'Listen carefully: "Microsoft Word", "The Ribbon", "Cursor", "Save As", "Cut and Paste", "Copy", "Undo", "Indent", "Bullets", "Alignment", "Spell Check", "Print Preview". Practice repeating each word aloud.',
      speechPrompt: 'Welcome to Lesson 4: Introduction to Microsoft Word, your digital typewriter and art studio. Remember: mistakes cost zero ink. Use Save As the first time you name a document, and Control S to save updates. Highlight words before using Cut, Copy, and Paste, press Control Z to Undo mistakes, set business documents to size 12, right-click red wavy lines to fix spelling, and always check Print Preview before printing.'
    },

    // ==========================================
    // 5. STUDENT & LOGGED-IN USER MATERIALS (from media/docs/)
    //    NOTE: Teacher-exclusive Lesson_Plan_and_Teaching_Guide_Introduction_to_Microsoft_Word.docx is NEVER listed here.
    // ==========================================
    studentMaterials: [
      {
        id: 'mat4_pptx',
        type: 'presentation',
        badge: 'PPTX Presentation • 13 Slides',
        icon: '📊',
        title: 'Introduction to Microsoft Word — Visual Playbook',
        description: 'Official 13-slide visual deck covering Word window anatomy, Save vs. Save As, Cut/Copy/Paste, Undo/Redo, formatting, spell check, and printing.',
        file: 'media/docs/Microsoft_Word_Visual_Guide.pptx',
        size: '12.9 MB',
        previewTab: 'presentation',
        previewMode: 'deck'
      },
      {
        id: 'mat4_pdf',
        type: 'pdf',
        badge: 'Visual Primer PDF • 13 Pages',
        icon: '📕',
        title: 'Introduction to Microsoft Word — Visual Primer Handbook',
        description: 'Full-color 13-page illustrated visual guide with keyboard shortcuts, alignment diagrams, troubleshooting decision tree, and universal cheat sheet.',
        file: 'media/docs/Microsoft_Word_Visual_Guide.pdf',
        size: '11.8 MB',
        previewTab: 'presentation',
        previewMode: 'pdf'
      },
      {
        id: 'mat4_review_docx',
        type: 'docx',
        badge: 'Review & Quiz DOCX',
        icon: '📝',
        title: 'Introduction to Microsoft Word: Quick Review & Quiz',
        description: '11-point quick review guide plus the 15-question student assessment with complete answer explanations.',
        file: 'media/docs/Review_and_Quiz_Introduction_to_Microsoft_Word.docx',
        size: '843 KB',
        previewTab: 'text',
        previewMode: 'cheatsheet'
      }
    ],

    // ==========================================
    // 6. QUIZ (15 Questions from Official Review DOCX)
    // ==========================================
    quiz: {
      title: 'Module 4 Knowledge Check: Introduction to Microsoft Word',
      timeLimitMinutes: 15,
      questions: [
        {
          id: 'm4_q1_word',
          type: 'radio',
          prompt: '1. What is Microsoft Word primarily used for?',
          options: [
            { id: 'm4_1a', text: 'Browsing websites on the internet', icon: '🌐', isCorrect: false },
            { id: 'm4_1b', text: 'Creating, editing, and saving text documents like resumes, letters, and essays', icon: '📝', isCorrect: true },
            { id: 'm4_1c', text: 'Cleaning viruses off the hard drive', icon: '🛡️', isCorrect: false },
            { id: 'm4_1d', text: 'Sending instant text messages to a cell phone', icon: '📱', isCorrect: false }
          ],
          explanation: 'Microsoft Word is a word processor for creating, formatting, and saving text documents.'
        },
        {
          id: 'm4_q2_blank_doc',
          type: 'radio',
          prompt: '2. How do you start a brand-new empty page in Microsoft Word?',
          options: [
            { id: 'm4_2a', text: 'Click File -> New -> Blank document', icon: '📄', isCorrect: true },
            { id: 'm4_2b', text: 'Press the Escape key five times', icon: '⌨️', isCorrect: false },
            { id: 'm4_2c', text: 'Click the Recycle Bin', icon: '🗑️', isCorrect: false },
            { id: 'm4_2d', text: 'Turn off the monitor', icon: '🖥️', isCorrect: false }
          ],
          explanation: 'File -> New -> Blank document opens a clean working page in Microsoft Word.'
        },
        {
          id: 'm4_q3_save_vs_save_as',
          type: 'radio',
          prompt: '3. What is the difference between "Save" and "Save As"?',
          options: [
            { id: 'm4_3a', text: 'There is no difference at all', icon: '⚖️', isCorrect: false },
            { id: 'm4_3b', text: '"Save As" lets you choose a new file name or location (or save a second version); "Save" updates your existing file', icon: '💾', isCorrect: true },
            { id: 'm4_3c', text: '"Save" deletes your document permanently', icon: '🗑️', isCorrect: false },
            { id: 'm4_3d', text: '"Save As" prints the document on paper', icon: '🖨️', isCorrect: false }
          ],
          explanation: '"Save As" names a new file or creates a separate version; "Save" (Ctrl + S) updates the current file.'
        },
        {
          id: 'm4_q4_copy',
          type: 'radio',
          prompt: '4. Which keyboard shortcut copies highlighted text without removing the original?',
          options: [
            { id: 'm4_4a', text: 'Ctrl + X (Cut)', icon: '✂️', isCorrect: false },
            { id: 'm4_4b', text: 'Ctrl + C (Copy)', icon: '📋', isCorrect: true },
            { id: 'm4_4c', text: 'Ctrl + Z (Undo)', icon: '↩️', isCorrect: false },
            { id: 'm4_4d', text: 'Ctrl + P (Print)', icon: '🖨️', isCorrect: false }
          ],
          explanation: 'Ctrl + C copies highlighted text to the clipboard while leaving the original text in place.'
        },
        {
          id: 'm4_q5_cut',
          type: 'radio',
          prompt: '5. Which action removes highlighted text from its original spot so you can move it somewhere else?',
          options: [
            { id: 'm4_5a', text: 'Copy (Ctrl + C)', icon: '📋', isCorrect: false },
            { id: 'm4_5b', text: 'Cut (Ctrl + X)', icon: '✂️', isCorrect: true },
            { id: 'm4_5c', text: 'Bold (Ctrl + B)', icon: '𝐁', isCorrect: false },
            { id: 'm4_5d', text: 'Spell Check', icon: '✅', isCorrect: false }
          ],
          explanation: 'Cut (Ctrl + X) removes the selected text from its spot so it can be pasted elsewhere.'
        },
        {
          id: 'm4_q6_undo',
          type: 'radio',
          prompt: '6. You accidentally deleted a whole paragraph! Which button or shortcut brings it right back?',
          options: [
            { id: 'm4_6a', text: 'The Undo button (curved arrow pointing left / Ctrl + Z)', icon: '↩️', isCorrect: true },
            { id: 'm4_6b', text: 'The Spacebar', icon: '␣', isCorrect: false },
            { id: 'm4_6c', text: 'The Caps Lock key', icon: '🔠', isCorrect: false },
            { id: 'm4_6d', text: 'File -> Close', icon: '❌', isCorrect: false }
          ],
          explanation: 'Undo (Ctrl + Z) reverses your last typing or deletion action immediately.'
        },
        {
          id: 'm4_q7_tab_indent',
          type: 'radio',
          prompt: '7. How do you indent the first line of a new paragraph in Microsoft Word?',
          options: [
            { id: 'm4_7a', text: 'Press the Tab key on your keyboard', icon: '⇥', isCorrect: true },
            { id: 'm4_7b', text: 'Press the Shift key ten times', icon: '⇧', isCorrect: false },
            { id: 'm4_7c', text: 'Click the Font Color button', icon: '🎨', isCorrect: false },
            { id: 'm4_7d', text: 'Turn the mouse upside down', icon: '🖱️', isCorrect: false }
          ],
          explanation: 'The Tab key creates a standard first-line paragraph indent.'
        },
        {
          id: 'm4_q8_bullets',
          type: 'radio',
          prompt: '8. Where do you go to add bullet points or numbers to a list?',
          options: [
            { id: 'm4_8a', text: 'The Paragraph section under the Home tab', icon: '📌', isCorrect: true },
            { id: 'm4_8b', text: 'The Windows Start Menu', icon: '🪟', isCorrect: false },
            { id: 'm4_8c', text: 'The Calculator program', icon: '🧮', isCorrect: false },
            { id: 'm4_8d', text: 'The power cord', icon: '🔌', isCorrect: false }
          ],
          explanation: 'Bullets and Numbering are located in the Paragraph group on the Home tab.'
        },
        {
          id: 'm4_q9_font_size',
          type: 'radio',
          prompt: '9. What is the standard font size commonly used for business letters and resumes?',
          options: [
            { id: 'm4_9a', text: 'Size 4', icon: '🔎', isCorrect: false },
            { id: 'm4_9b', text: 'Size 12', icon: '🔤', isCorrect: true },
            { id: 'm4_9c', text: 'Size 48', icon: '📢', isCorrect: false },
            { id: 'm4_9d', text: 'Size 72', icon: '🪧', isCorrect: false }
          ],
          explanation: 'Size 12 is the standard readable size for formal documents, business letters, and resumes.'
        },
        {
          id: 'm4_q10_bold',
          type: 'radio',
          prompt: '10. What does the "B" button in the Font section do to highlighted words?',
          options: [
            { id: 'm4_10a', text: 'Makes the letters Bold (thicker and darker)', icon: '𝐁', isCorrect: true },
            { id: 'm4_10b', text: 'Slants the letters sideways', icon: '𝐼', isCorrect: false },
            { id: 'm4_10c', text: 'Draws a line under the letters', icon: 'U̲', isCorrect: false },
            { id: 'm4_10d', text: 'Erases the words', icon: '🧹', isCorrect: false }
          ],
          explanation: 'Bold (B) makes selected text thicker and darker so headings stand out.'
        },
        {
          id: 'm4_q11_spellcheck',
          type: 'radio',
          prompt: '11. In Microsoft Word, what does a red wavy line underneath a word indicate?',
          options: [
            { id: 'm4_11a', text: 'The word is a clickable internet link', icon: '🔗', isCorrect: false },
            { id: 'm4_11b', text: 'A possible spelling mistake', icon: '〰️', isCorrect: true },
            { id: 'm4_11c', text: 'Your printer is out of paper', icon: '🖨️', isCorrect: false },
            { id: 'm4_11d', text: 'The document is locked', icon: '🔒', isCorrect: false }
          ],
          explanation: 'Red wavy underlines flag potential spelling errors; blue/green lines flag grammar or spacing suggestions.'
        },
        {
          id: 'm4_q12_center',
          type: 'radio',
          prompt: '12. Which alignment button moves your document title straight to the middle of the page?',
          options: [
            { id: 'm4_12a', text: 'Align Left', icon: '⬅️', isCorrect: false },
            { id: 'm4_12b', text: 'Center', icon: '↔️', isCorrect: true },
            { id: 'm4_12c', text: 'Align Right', icon: '➡️', isCorrect: false },
            { id: 'm4_12d', text: 'Decrease Indent', icon: '⇤', isCorrect: false }
          ],
          explanation: 'Center alignment positions titles in the middle between the left and right page margins.'
        },
        {
          id: 'm4_q13_find_replace',
          type: 'radio',
          prompt: '13. You want to replace the word "email" with "electronic mail" across an entire 10-page document. Which tool should you use?',
          options: [
            { id: 'm4_13a', text: 'Find and Replace (Ctrl + H)', icon: '🔍', isCorrect: true },
            { id: 'm4_13b', text: 'Page Number', icon: '#️⃣', isCorrect: false },
            { id: 'm4_13c', text: 'Highlight Color', icon: '🖍️', isCorrect: false },
            { id: 'm4_13d', text: 'Redo', icon: '↪️', isCorrect: false }
          ],
          explanation: 'Find and Replace (Ctrl + H) swaps words across the whole document at once.'
        },
        {
          id: 'm4_q14_insert_tab',
          type: 'radio',
          prompt: '14. Under which tab can you insert automatic Page Numbers, Headers, and Footers?',
          options: [
            { id: 'm4_14a', text: 'The Insert tab', icon: '➕', isCorrect: true },
            { id: 'm4_14b', text: 'The Review tab', icon: '📝', isCorrect: false },
            { id: 'm4_14c', text: 'The View tab', icon: '👁️', isCorrect: false },
            { id: 'm4_14d', text: 'The Mailings tab', icon: '✉️', isCorrect: false }
          ],
          explanation: 'Page Number, Header, and Footer tools are found under the Insert tab.'
        },
        {
          id: 'm4_q15_print_preview',
          type: 'radio',
          prompt: '15. Before clicking Print, why is it helpful to look at the Print Preview screen?',
          options: [
            { id: 'm4_15a', text: 'It cleans the printer ink cartridges', icon: '🧽', isCorrect: false },
            { id: 'm4_15b', text: 'It lets you see exactly how the pages will look on paper so you avoid wasting paper and ink', icon: '🖨️', isCorrect: true },
            { id: 'm4_15c', text: 'It changes your font to another language', icon: '🌐', isCorrect: false },
            { id: 'm4_15d', text: 'It saves the file to your email inbox', icon: '📧', isCorrect: false }
          ],
          explanation: 'Print Preview shows the final page layout on screen before printing so you catch mistakes first.'
        }
      ]
    },

    // ==========================================
    // 7. TEACHER-EXCLUSIVE NOTES & FULL VERBATIM SCRIPT
    //    (HIDDEN FROM STUDENTS! Rendered ONLY for authenticated Teachers & Admin)
    // ==========================================
    teacherNotes: {
      teacherExclusiveDoc: {
        title: 'Lesson Plan & Teaching Guide — Introduction to Microsoft Word (.DOCX)',
        file: 'media/docs/Lesson_Plan_and_Teaching_Guide_Introduction_to_Microsoft_Word.docx',
        size: '849 KB',
        badge: '🔒 Teacher-Exclusive Script',
        description: 'Exclusive instructor handbook with 8-block verbatim delivery script, cognitive metaphors, 9-step Word practice mission, and 5 troubleshooting scenarios.'
      },
      courseInfo: {
        audience: 'Adult learners, newcomers, and seniors with beginner digital literacy and developing English proficiency (CLB 1–3 friendly).',
        duration: '90–120 Minutes (45–50 mins guided interactive demonstration / 45–60 mins hands-on practical lab drills).',
        languageLevel: 'CLB 1–3 Friendly • Plain, calm English with overhead Ribbon cues',
        equipment: 'Instructor projector, individual Windows computers with Microsoft Word installed, sample practice text file, printed student reference cheat-sheets.'
      },
      learningGoal: 'Equip learners to open blank Word documents, understand Tabs & Ribbon navigation, distinguish Save vs. Save As vs. Open, edit text with Cut/Copy/Paste and Undo/Redo, format paragraphs and fonts (Tab, Bullets, Alignment, Size 12, B/I/U, Highlight/Color), proofread with Spell Check and Find & Replace, insert Page Numbers/Headers, and verify Print Preview.',
      methodologyTips: [
        'The "Say – Show – Do – Check" Protocol: State the goal in plain, calm English, demonstrate the click or shortcut twice on the overhead projector while pointing to the Ribbon landmark, instruct students to do it, and scan every screen before advancing.',
        'Universal Cognitive Anchors & Metaphors: Microsoft Word = digital typewriter & magic eraser/art studio (mistakes cost zero ink); The Ribbon & Tabs = labeled wooden tool drawers; Clipboard Cut/Copy/Paste = Scissors, Photocopier, and Glue; Save vs. Save As = updating an existing notebook vs. creating a brand-new second notebook; Undo/Redo = Time Machine backward & forward.',
        'Low-Stress Environment: Remind learners regularly — "You cannot break Microsoft Word or damage the computer by clicking the wrong button."',
        'Instructor Etiquette: Keep hands off the student\'s mouse — point with a finger or pen and guide verbally so learners build independent muscle memory.'
      ],
      scriptBlocks: [
        {
          title: 'Block 1: Welcome, What is MS Word & Opening a Blank Document',
          duration: '12 Minutes',
          objective: 'Understand what Microsoft Word is used for, open a blank document, and identify the Ribbon tabs and cursor navigation.',
          script: '"Good morning, everyone! Welcome back to computer class at Welcome Place! Adjust your chair so your wrists rest comfortably on the desk. Shake out your hands. Today we learn one of the most important office programs in the world: Microsoft Word (often called MS Word). People use it every day to type resumes, cover letters, school essays, flyers, and reports. Look for the blue icon with a white letter W on your desktop or taskbar, double-click it, and click Blank document (or File -> New -> Blank document). See that blinking vertical line? That is your Cursor—it shows where your letters appear. Remember: Enter moves to a new line, and Arrow keys move around words you already typed. Look at the top strip: File, Home, Insert, Design, Layout, References, Review, View—these Tabs open different tools on the Ribbon below!"',
          teacherActions: [
            'Point to the blinking vertical I-beam cursor on the projector before students start typing.',
            'Verify everyone has a full white page open (not backstage menu or collapsed ribbon).'
          ]
        },
        {
          title: 'Block 2: Saving Your Work — Save, Save As & Open',
          duration: '12 Minutes',
          objective: 'Master the critical difference between Save and Save As, and know how to reopen a saved file.',
          script: '"In Microsoft Word, your work is NOT saved automatically unless cloud sync is turned on. If the power goes out before you save, your typing disappears! So we save early and save often. Use Save As the VERY FIRST time you save a new document, or when you want a second copy with a different name (like Resume_Version1 and Resume_Version2): click File -> Save As, choose Desktop or Documents, type a clear file name, and click Save. Once your file already has a name, just click the small Floppy Disk icon in the top-left corner or press Ctrl + S to Save updates quickly. Tomorrow, click File -> Open to continue working on your letter."',
          teacherActions: [
            'Check that students choose Desktop or Documents rather than leaving an unclear folder.',
            'Remind students not to create 5 duplicate files with Save As once the file already has a name.'
          ]
        },
        {
          title: 'Block 3: Editing Essentials — Cut, Copy, Paste & Undo/Redo',
          duration: '15 Minutes',
          objective: 'Highlight text and execute Cut (Ctrl+X), Copy (Ctrl+C), Paste (Ctrl+V), Undo, and Redo.',
          script: '"Imagine you typed a sentence at the bottom of your page and want to move it to the top without typing it again! First, you must Highlight (Select) the words: hold down your left mouse button and drag across them until they turn grey or blue. Then choose your tool: Copy (Ctrl + C) is like a photocopier—it keeps the original words and copies them to memory. Cut (Ctrl + X) is like scissors—it removes the original words so you can move them somewhere else. Paste (Ctrl + V) is like glue—click where you want the words to go and press Ctrl + V. And if you make a mistake? Click the curved arrow pointing Left at the top-left—Undo (Ctrl + Z)! Right next to it, Redo (Ctrl + Y) brings back anything you undid by accident."',
          teacherActions: [
            'Emphasize the rule: "You must select before you affect!"',
            'Practice deliberately deleting a line and rescuing it with Ctrl + Z.'
          ]
        },
        {
          title: 'Block 4: Paragraph Structure — Indenting, Tab, Bullets & Alignment',
          duration: '15 Minutes',
          objective: 'Use Tab and Increase/Decrease Indent, create Bulleted and Numbered lists, and align text Left, Center, Right, or Justify.',
          script: '"Let us look at the Paragraph section under the Home tab. (1) Indenting & Tab: press the Tab key once to push the first line of a new paragraph neatly to the right, or click Increase Indent on the ribbon. (2) Bullets & Numbering: click Bullets (three dots with lines) for a resume or grocery list, or Numbering (1, 2, 3) for step-by-step instructions. (3) Text Alignment: Align Left is the standard starting edge for letters; Center moves your title straight to the middle of the page; Align Right pushes text to the right edge (great for dates); Justify makes both left and right edges straight like a newspaper!"',
          teacherActions: [
            'Have students press Tab once (not Spacebar 5 times!) to indent.',
            'Demonstrate toggling Center on a title and returning to Align Left for body paragraphs.'
          ]
        },
        {
          title: 'Block 5: Styling Text — Fonts, Sizes, B/I/U, Highlight & Color',
          duration: '15 Minutes',
          objective: 'Customize font family, font size (12 pt standard), Bold, Italic, Underline, Text Highlight Color, and Font Color.',
          script: '"Look at the Font section under the Home tab. Next to Calibri (Body), click the dropdown arrow to change the handwriting style. Next to it is the size number—in business letters and resumes, 12 is the standard readable size! Bold (B) makes letters thick and dark for headings. Italic (I) slants letters sideways for emphasis. Underline (U) draws a neat line beneath words. Text Highlight Color (the marker icon) paints bright yellow behind text, and Font Color (the letter A with a red bar) changes the ink color itself!"',
          teacherActions: [
            'Remind students to highlight existing text before clicking Bold, Size 12, or Font Color.',
            'Show how to turn Bold off before typing the next normal paragraph.'
          ]
        },
        {
          title: 'Block 6: Proofing & Navigation — Spell Check and Find & Replace',
          duration: '12 Minutes',
          objective: 'Fix red/blue/green spellcheck underlines and use Find (Ctrl+F) and Replace (Ctrl+H).',
          script: '"Microsoft Word automatically checks your spelling and grammar. A red wavy line means a spelling mistake; a blue or green line means a grammar or spacing suggestion. To fix it, Right-Click directly on the underlined word and click the correct spelling—or if a name is spelled correctly, click Ignore! Now imagine you wrote a 5-page report and accidentally typed \'email\' instead of \'electronic mail\' twenty times: press Ctrl + F to Find any word, or press Ctrl + H to open Replace, type the old word on top and the new word below, and click Replace All. Word fixes all twenty copies in one second!"',
          teacherActions: [
            'Confirm students right-click (not left-click) the red wavy underline to open spelling suggestions.',
            'Walk through a live Ctrl + H Replace example on the projector.'
          ]
        },
        {
          title: 'Block 7: Document Layout & Finishing — Page Numbers, Headers/Footers & Printing',
          duration: '12 Minutes',
          objective: 'Insert automatic Page Numbers, add Headers/Footers, and check Print Preview before printing.',
          script: '"Go to the Insert tab at the top. Click Page Number, choose Top of Page or Bottom of Page, and pick a style—Word automatically numbers every page! A Header repeats at the very top of every page (like your name or document title), and a Footer repeats at the very bottom. When finished typing in a Header or Footer, click the red Close Header and Footer button on the ribbon (or double-click the middle white page)! Finally, click File -> Print and always look at Print Preview on the right side first so you check how the page looks before wasting paper and ink!"',
          teacherActions: [
            'Watch for students stuck in faded-grey Header/Footer mode; show double-clicking the white body.',
            'Point out the Print Preview pane on the right side of File -> Print.'
          ]
        },
        {
          title: 'Block 8: Guided Hands-On Student Lab Mission',
          duration: '25–30 Minutes',
          objective: 'Independent practice combining all core MS Word skills.',
          script: '"Now let us combine every skill! Step 1: Open Microsoft Word and start a Blank document. Step 2: Save it immediately using File -> Save As on Desktop as [Your Name] - Word Practice. Step 3: Type your full name at the top, highlight it, make it Bold, Size 18, Center Aligned, and dark blue Font Color. Step 4: Press Enter twice, switch back to Align Left, Size 12, Black font, and turn off Bold. Step 5: Click Bullets and list 3 skills you are learning in computer class. Step 6: Intentionally misspell one word (e.g. compter), right-click the red underline, and fix it. Step 7: Test Copy (Ctrl+C), Paste (Ctrl+V), and Undo (Ctrl+Z). Step 8: Go to Insert -> Page Number -> Bottom of Page. Step 9: Check File -> Print Preview, then press Ctrl + S to save your final changes!"',
          teacherActions: [
            'Circulate silently without grabbing student mice; give gentle verbal cues.',
            'Verify each student finishes with a saved file on Desktop and Ctrl + S.'
          ]
        }
      ],
      practiceTracksTitle: '🧪 Guided Hands-On Student Lab Mission: Word Practice (Block 8)',
      practiceTracks: [
        { track: 'Phase 1: Create & Save As', tool: 'MS Word & File -> Save As', skill: 'Blank Doc & First-Time Naming', focus: 'Open Blank document and Save As on Desktop as "[Your Name] - Word Practice"' },
        { track: 'Phase 2: Heading & Font Styling', tool: 'Home -> Font & Paragraph', skill: 'Bold, Size 18/12, Center & Color', focus: 'Style full name (Bold, Size 18, Center, Blue), then reset body to Align Left, Size 12, Black' },
        { track: 'Phase 3: Bullets, Proofing & Edit', tool: 'Bullets, Right-Click, Ctrl+C/V/Z', skill: 'Lists, Spell Check & Clipboard', focus: 'List 3 skills with Bullets, fix "compter" via right-click, test Copy/Paste & Undo' },
        { track: 'Phase 4: Page Numbers & Preview', tool: 'Insert -> Page Number & File -> Print', skill: 'Layout & Final Save (Ctrl+S)', focus: 'Insert Bottom Page Number, inspect Print Preview, and press Ctrl + S to save' }
      ],
      classroomExercises: [
        'Block 1: Welcome, What is MS Word & Opening a Blank Document (12 min) — Blue W icon, Tabs, Ribbon & Cursor.',
        'Block 2: Saving Your Work (12 min) — Save As vs. Save (Ctrl + S) & File -> Open.',
        'Block 3: Editing Essentials (15 min) — Highlight first, Cut (Ctrl+X), Copy (Ctrl+C), Paste (Ctrl+V), Undo/Redo.',
        'Block 4: Paragraph Structure (15 min) — Tab indent, Bullets & Numbering, Left/Center/Right/Justify alignment.',
        'Block 5: Styling Text (15 min) — Font family, Size 12 pt standard, Bold, Italic, Underline, Highlight & Font Color.',
        'Block 6: Proofing & Navigation (12 min) — Red/blue spellcheck underlines & Find/Replace (Ctrl+F / Ctrl+H).',
        'Block 7: Document Layout & Printing (12 min) — Page Numbers, Headers/Footers & File -> Print Preview.',
        'Block 8: Guided Hands-On Student Lab Mission (25–30 min) — 9-step Word Practice document.'
      ],
      troubleshooting: [
        'Typing replaces highlighted text unexpectedly: Text was selected when student pressed a key — Click the Undo arrow (Ctrl + Z) immediately in the top-left corner.',
        'Student cannot type inside the main body of the page: Header or Footer editing mode is still open (main body looks faded grey) — Double-click in the middle white area of the page, or click the red Close Header and Footer button on the ribbon.',
        'Ribbon buttons disappeared: Ribbon collapsed by double-clicking a tab — Single-click the Home tab and click the small pushpin icon on the far right of the ribbon to lock it open.',
        '"Save" vs. "Save As" confusion: Student keeps creating duplicate files every time they save — Explain: Use Save As once at the beginning to name the file; use the floppy disk icon (Ctrl + S) for all updates after that.',
        'Red line appears under student\'s own non-English name: Word\'s English dictionary doesn\'t recognize the name — Right-click the name and select "Ignore All" or "Add to Dictionary".'
      ],
      verbatimScriptHighlights: [
        {
          block: 'Block 3 — Selection Rule',
          quote: '"First, you must Highlight (Select) the words: hold down your left mouse button and drag across the words until they turn grey/blue. You must select before you affect."'
        },
        {
          block: 'Block 3 — Clipboard Metaphor',
          quote: '"Copy (Ctrl + C) is like a photocopier! Cut (Ctrl + X) is like scissors! Paste (Ctrl + V) is like glue!"'
        },
        {
          block: 'Block 7 — Print Preview Rule',
          quote: '"Always look at the Print Preview on the right side of the screen first so you can check how the page looks before wasting paper and ink!"'
        }
      ]
    }
  }
];

if (typeof window !== 'undefined') {
  window.MODULES_DATA = MODULES_DATA;
}
