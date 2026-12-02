const courseDefinitions = [
  {
    slug: 'computer-science-foundations',
    title: 'Computer Science Foundations',
    subtitle: 'Build a clear foundation in how software and computers work.',
    description: 'Explore binary, operating systems, networking, algorithms and the ideas behind modern computing through beginner-friendly explanations and practical exercises.',
    category: 'CSE & IT',
    level: 'Beginner',
    price: 0,
    focus: 'computer science and systems',
    project: 'a command-line system information tool'
  },
  {
    slug: 'c-programming-problem-solving',
    title: 'C Programming and Problem Solving',
    subtitle: 'Learn structured programming with C from the ground up.',
    description: 'Practice variables, control flow, functions, arrays, pointers and file handling while developing a repeatable approach to solving programming problems.',
    category: 'Programming',
    level: 'Beginner',
    price: 0,
    focus: 'C programming fundamentals',
    project: 'a menu-driven student grade manager'
  },
  {
    slug: 'python-programming-starter',
    title: 'Python Programming Starter',
    subtitle: 'Write your first useful programs with Python.',
    description: 'Learn Python syntax, collections, functions, modules and exceptions, then apply them to small automation and data-processing tasks.',
    category: 'Programming',
    level: 'Beginner',
    price: 0,
    focus: 'Python programming',
    project: 'a command-line task tracker'
  },
  {
    slug: 'java-programming-basics',
    title: 'Java Programming Basics',
    subtitle: 'Get started with Java and object-oriented programming.',
    description: 'Work through Java types, conditionals, loops, methods, classes and collections with guided practice designed for new programmers.',
    category: 'Programming',
    level: 'Beginner',
    price: 0,
    focus: 'Java fundamentals',
    project: 'a simple library checkout application'
  },
  {
    slug: 'data-structures-algorithms-intro',
    title: 'Data Structures and Algorithms: First Steps',
    subtitle: 'Understand the building blocks behind efficient software.',
    description: 'Explore arrays, linked lists, stacks, queues, searching, sorting and Big O notation with visual walkthroughs and beginner exercises.',
    category: 'CSE & IT',
    level: 'Beginner',
    price: 0,
    focus: 'data structures and algorithm analysis',
    project: 'a searchable contact directory'
  },
  {
    slug: 'git-github-collaboration',
    title: 'Git and GitHub for Collaboration',
    subtitle: 'Track changes and work confidently with a team.',
    description: 'Practice repositories, commits, branches, merges, pull requests and resolving conflicts in a safe, hands-on workflow.',
    category: 'Software Engineering',
    level: 'Beginner',
    price: 0,
    focus: 'Git and GitHub workflows',
    project: 'a collaborative documentation repository'
  },
  {
    slug: 'html-css-responsive-web',
    title: 'HTML and CSS: Responsive Web Basics',
    subtitle: 'Create accessible pages that work on mobile and desktop.',
    description: 'Learn semantic HTML, CSS selectors, layout, Flexbox, Grid and responsive design by building a clean multi-section website.',
    category: 'Web Development',
    level: 'Beginner',
    price: 0,
    focus: 'HTML, CSS and responsive layouts',
    project: 'a responsive personal portfolio page'
  },
  {
    slug: 'javascript-fundamentals',
    title: 'JavaScript Fundamentals',
    subtitle: 'Make web pages interactive with modern JavaScript.',
    description: 'Understand values, functions, arrays, objects, DOM events and asynchronous basics through practical browser-based exercises.',
    category: 'Web Development',
    level: 'Beginner',
    price: 0,
    focus: 'JavaScript fundamentals',
    project: 'an interactive quiz application'
  },
  {
    slug: 'sql-database-fundamentals',
    title: 'SQL and Database Fundamentals',
    subtitle: 'Query, organize and reason about relational data.',
    description: 'Learn tables, keys, joins, filtering, aggregation and basic database design using realistic examples and progressive SQL exercises.',
    category: 'Database & Networking',
    level: 'Beginner',
    price: 0,
    focus: 'SQL and relational databases',
    project: 'a small course registration database'
  },
  {
    slug: 'linux-command-line',
    title: 'Linux Command Line Essentials',
    subtitle: 'Navigate files and automate everyday terminal work.',
    description: 'Use the shell, paths, permissions, processes, pipes and basic scripts to become comfortable working in a Linux environment.',
    category: 'Cloud & DevOps',
    level: 'Beginner',
    price: 0,
    focus: 'Linux and shell commands',
    project: 'a reusable system maintenance script'
  },
  {
    slug: 'computer-networking-basics',
    title: 'Computer Networking Basics',
    subtitle: 'Understand how devices and services communicate.',
    description: 'Learn IP addresses, DNS, HTTP, ports, routing and common network troubleshooting concepts with clear diagrams and exercises.',
    category: 'Database & Networking',
    level: 'Beginner',
    price: 0,
    focus: 'computer networking',
    project: 'a documented home-network troubleshooting guide'
  },
  {
    slug: 'cybersecurity-awareness',
    title: 'Cybersecurity Awareness for Developers',
    subtitle: 'Learn practical security habits for everyday software work.',
    description: 'Explore authentication, secure passwords, common web risks, safe dependency habits and responsible security practice in a defensive context.',
    category: 'Cybersecurity',
    level: 'Beginner',
    price: 0,
    focus: 'defensive cybersecurity fundamentals',
    project: 'a security checklist for a sample web app'
  },
  {
    slug: 'software-testing-fundamentals',
    title: 'Software Testing Fundamentals',
    subtitle: 'Find defects earlier with clear, repeatable tests.',
    description: 'Understand test cases, edge cases, unit testing, integration testing and bug reports using simple software examples.',
    category: 'Software Engineering',
    level: 'Beginner',
    price: 0,
    focus: 'software testing',
    project: 'a test plan and automated checks for a small app'
  },
  {
    slug: 'ui-ux-for-developers',
    title: 'UI and UX Essentials for Developers',
    subtitle: 'Build interfaces that are easier to use and understand.',
    description: 'Practice visual hierarchy, accessible controls, responsive layouts, usability checks and design handoff with developer-focused examples.',
    category: 'Software Engineering',
    level: 'Beginner',
    price: 0,
    focus: 'UI, UX and accessibility',
    project: 'an accessible dashboard wireframe'
  },
  {
    slug: 'cloud-computing-first-steps',
    title: 'Cloud Computing: First Steps',
    subtitle: 'Understand cloud services before your first deployment.',
    description: 'Learn cloud service models, regions, storage, compute, identity and cost-awareness concepts through provider-neutral examples.',
    category: 'Cloud & DevOps',
    level: 'Beginner',
    price: 0,
    focus: 'cloud computing concepts',
    project: 'a simple cloud-ready application architecture'
  },
  {
    slug: 'full-stack-web-development',
    title: 'Full-Stack Web Development with React and Node.js',
    subtitle: 'Build and deploy a complete web application.',
    description: 'Create a production-minded full-stack app using React, Express, MongoDB, authentication, validation and deployment workflows.',
    category: 'Web Development',
    level: 'Intermediate',
    price: 3500,
    focus: 'React, Node.js and MongoDB',
    project: 'a deployed full-stack course discovery app'
  },
  {
    slug: 'nodejs-api-mongodb',
    title: 'Backend APIs with Node.js, Express and MongoDB',
    subtitle: 'Design reliable APIs and persist application data.',
    description: 'Build REST endpoints with Express, model data with MongoDB and Mongoose, add authentication and validate requests with focused tests.',
    category: 'Web Development',
    level: 'Intermediate',
    price: 2900,
    focus: 'Node.js, Express and MongoDB',
    project: 'a secure REST API for a learning platform'
  },
  {
    slug: 'django-web-applications',
    title: 'Python Web Applications with Django',
    subtitle: 'Build maintainable web apps with Django conventions.',
    description: 'Develop a Django application using models, views, templates, forms, authentication and automated tests, then prepare it for deployment.',
    category: 'Web Development',
    level: 'Intermediate',
    price: 3200,
    focus: 'Python and Django',
    project: 'a searchable Django job board'
  },
  {
    slug: 'java-spring-boot-backend',
    title: 'Java Backend Development with Spring Boot',
    subtitle: 'Create tested, maintainable Java services.',
    description: 'Build REST APIs with Spring Boot, persistence, validation, dependency injection and practical testing patterns for backend applications.',
    category: 'Web Development',
    level: 'Intermediate',
    price: 3800,
    focus: 'Java and Spring Boot',
    project: 'a Spring Boot inventory service'
  },
  {
    slug: 'flutter-mobile-app-development',
    title: 'Cross-Platform Mobile Apps with Flutter',
    subtitle: 'Build polished Android and iOS experiences from one codebase.',
    description: 'Create Flutter interfaces, manage application state, connect to APIs, handle navigation and prepare a mobile app for release.',
    category: 'Mobile Development',
    level: 'Intermediate',
    price: 4200,
    focus: 'Flutter and Dart',
    project: 'a mobile habit-tracking application'
  },
  {
    slug: 'python-data-analysis-projects',
    title: 'Practical Data Analysis with Python',
    subtitle: 'Turn real-world datasets into useful findings.',
    description: 'Use Python, pandas and visualization techniques to clean data, explore trends, communicate results and build a reproducible analysis.',
    category: 'Data Science & AI',
    level: 'Intermediate',
    price: 3000,
    focus: 'Python data analysis',
    project: 'an exploratory analysis dashboard'
  },
  {
    slug: 'advanced-dsa-interview-prep',
    title: 'Advanced Data Structures and Coding Interview Practice',
    subtitle: 'Solve harder problems with efficient, explainable approaches.',
    description: 'Study trees, graphs, heaps, dynamic programming and complexity tradeoffs, then practice explaining and testing your solutions.',
    category: 'CSE & IT',
    level: 'Advanced',
    price: 2600,
    focus: 'advanced algorithms and data structures',
    project: 'a tested collection of optimized coding solutions'
  },
  {
    slug: 'devops-docker-ci-cd',
    title: 'DevOps with Docker and CI/CD',
    subtitle: 'Automate repeatable builds, tests and deployments.',
    description: 'Containerize an application, write dependable CI checks, manage configuration safely and learn deployment practices for small teams.',
    category: 'Cloud & DevOps',
    level: 'Intermediate',
    price: 4500,
    focus: 'Docker and CI/CD workflows',
    project: 'an automated containerized deployment pipeline'
  },
  {
    slug: 'web-application-security',
    title: 'Web Application Security for Software Teams',
    subtitle: 'Build safer applications with defensive engineering.',
    description: 'Learn secure design, access control, input validation, dependency hygiene and practical testing against common web application risks.',
    category: 'Cybersecurity',
    level: 'Intermediate',
    price: 3900,
    focus: 'defensive web application security',
    project: 'a security review and remediation plan for a demo app'
  },
  {
    slug: 'machine-learning-python',
    title: 'Machine Learning with Python: Applied Foundations',
    subtitle: 'Train, evaluate and explain your first useful models.',
    description: 'Explore data preparation, supervised learning, model evaluation and responsible interpretation with practical Python notebooks.',
    category: 'Data Science & AI',
    level: 'Intermediate',
    price: 4800,
    focus: 'applied machine learning with Python',
    project: 'a documented end-to-end prediction model'
  }
];

function createModules(focus, project) {
  return [
    {
      title: `${focus} foundations`,
      lessons: [
        {
          title: `Understand the core ideas in ${focus}`,
          description: `Learn the key terms and concepts behind ${focus}, when they are useful, and how they fit into real software projects. Write down the ideas in your own words and identify one example from an application you use.`,
          duration: '18 min'
        },
        {
          title: 'Set up your tools and workflow',
          description: `Prepare a workspace for learning ${focus}. Follow the setup checklist, confirm each tool works, and keep your notes and practice files organized so you can repeat the workflow.`,
          duration: '16 min'
        },
        {
          title: 'Practice essential techniques',
          description: `Apply the foundational ${focus} techniques to a small exercise. Record the steps you took, check the result, and note one improvement you would make next time.`,
          duration: '22 min'
        }
      ]
    },
    {
      title: `Apply ${focus} in practice`,
      lessons: [
        {
          title: `Plan and build ${project}`,
          description: `Break ${project} into small requirements, sketch the data and user flow, then build a working first version using the ideas from ${focus}. Keep the scope small enough to finish and explain.`,
          duration: '25 min'
        },
        {
          title: 'Test, debug and improve your work',
          description: `Check normal inputs as well as edge cases in your project. Reproduce problems, inspect the relevant output, fix the cause, and rerun your checks to confirm the improvement.`,
          duration: '20 min'
        },
        {
          title: 'Review your project and next steps',
          description: `Review what your project does, what you learned about ${focus}, and what you would change before sharing it. Write a short README with setup steps and a list of possible next features.`,
          duration: '15 min'
        }
      ]
    }
  ];
}

export const catalogCourses = courseDefinitions.map(({ focus, project, ...course }) => ({
  ...course,
  thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900',
  instructor: 'Nexa Academy',
  published: true,
  modules: createModules(focus, project)
}));

export const catalogCounts = {
  free: catalogCourses.filter(course => course.price === 0).length,
  paid: catalogCourses.filter(course => course.price > 0).length
};
