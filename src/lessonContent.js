export const lessons = [
  {
    id: "react-intro",
    course: "Complete React Development",
    title: "Introduction to React",
    summary:
      "React builds screens from components. A component is a reusable piece of the interface.",
    example:
      "A shop renders one ProductCard for every item. Changing the card design updates the whole list.",
    prompt: "How would you break up a shop page into components?",
    probe: "What would you reuse across products?",
    tasks: [
      [
        "Which unit should render each product?",
        "",
        ["ProductCard", "Entire shop"],
        0,
      ],
      ["How many card instances show five products?", "", ["1", "5"], 1],
    ],
  },
  {
    id: "props",
    course: "Complete React Development",
    title: "Components & Props",
    summary:
      "Props carry data from a parent into a child. A child treats its props as read only.",
    example:
      "Two badges use the same component. The parent passes a different label to each badge.",
    prompt: "How do two instances show different labels?",
    probe: "Who owns the label value?",
    tasks: [
      ["Who supplies a badge prop?", "", ["Browser history", "Parent"], 1],
      [
        "How should a child request a change?",
        "",
        ["Call a callback", "Overwrite its props"],
        0,
      ],
    ],
  },
  {
    id: "hooks",
    course: "Complete React Development",
    title: "State & Hooks",
    summary:
      "State remembers a value between renders. A setter requests a new render with the updated value.",
    example:
      "A counter starts at two. One click adds one to the previous count. The next render shows three.",
    prompt: "How does a counter keep its value between clicks?",
    probe: "What triggers the new render?",
    tasks: [
      ["What follows one increment from two?", "", ["3", "2"], 0],
      ["Which hook stores the count?", "", ["useEffect", "useState"], 1],
    ],
  },
  {
    id: "arrays",
    course: "Java DSA Masterclass",
    title: "Arrays Basics",
    summary:
      "A Java array stores a fixed number of elements. Positions start at zero.",
    example:
      "In an array containing ten, twenty and thirty, index one gives twenty. The last index is two.",
    prompt: "How do you find the last valid array index?",
    probe: "Why does indexing start at zero here?",
    tasks: [
      ["What is the last index for length six?", "", ["6", "5"], 1],
      ["Which index reads the first item?", "", ["0", "1"], 0],
    ],
  },
  {
    id: "lists",
    course: "Java DSA Masterclass",
    title: "Linked List",
    summary:
      "A singly linked list stores a value and a link to the next node. The head points to the first node.",
    example:
      "To insert B between A and C, point B to C first. Then change the link from A to B.",
    prompt: "How do you insert a node without losing the rest of the list?",
    probe: "Which link must you preserve first?",
    tasks: [
      ["What follows B after insertion?", "", ["C", "A"], 0],
      ["Which link starts traversal?", "", ["Tail", "Head"], 1],
    ],
  },
  {
    id: "trees",
    course: "Java DSA Masterclass",
    title: "Binary Trees",
    summary:
      "A binary tree node has at most two children. A leaf has no children.",
    example:
      "A root has two children and neither has descendants. This tree has three nodes and two leaves.",
    prompt: "How can you identify a leaf in a binary tree?",
    probe: "Can a root also be a leaf?",
    tasks: [
      ["How many children can a binary node have at most?", "", ["3", "2"], 1],
      ["How many leaves does a single node tree have?", "", ["1", "0"], 0],
    ],
  },
  {
    id: "python",
    course: "Python for Data Science",
    title: "Python Basics",
    summary:
      "Python lists keep items in order. A slice includes its start position and excludes its stop position.",
    example:
      "Take the first two items from a list of three scores. The slice stops before index two.",
    prompt: "How would you select the first two scores?",
    probe: "Does the stop index belong to the result?",
    tasks: [
      [
        "Which slice takes two items from the start?",
        "",
        ["scores[:2]", "scores[:1]"],
        0,
      ],
      ["Which item does scores[-1] return?", "", ["First", "Last"], 1],
    ],
  },
  {
    id: "pandas",
    course: "Python for Data Science",
    title: "NumPy & Pandas",
    summary:
      "NumPy arrays support numerical operations. A pandas DataFrame gives columns names for analysis.",
    example:
      "Select the price column of a sales table. Its mean gives the average price across valid rows.",
    prompt: "How would you summarize a column of sales prices?",
    probe: "How would missing values affect that summary?",
    tasks: [
      ["Which operation gives the average?", "", ["sum()", "mean()"], 1],
      [
        "Which structure has named columns?",
        "",
        ["DataFrame", "Plain list"],
        0,
      ],
    ],
  },
  {
    id: "ml-intro",
    course: "Python for Data Science",
    title: "Machine Learning Intro",
    summary:
      "Machine learning finds patterns in examples. A separate test set checks how well a model handles new data.",
    example:
      "Train on past sales and test on a later month. Keep that month out of training to avoid leaking future information.",
    prompt: "Why should we reserve some examples for testing?",
    probe: "What happens if test rows are used to train?",
    tasks: [
      [
        "Which data should measure final performance?",
        "",
        ["Unseen examples", "Training rows"],
        0,
      ],
      [
        "Which split suits forecasting?",
        "",
        ["Train on the future", "Earlier train, later test"],
        1,
      ],
    ],
  },
  {
    id: "ux",
    course: "UI/UX Design Fundamentals",
    title: "Introduction to UI/UX",
    summary:
      "User interface design covers visible controls. User experience includes the whole path to a goal.",
    example:
      "A checkout button can look attractive while customers still struggle to finish. Observe where they pause or give up.",
    prompt: "How would you tell whether checkout is easy to use?",
    probe: "What would you measure in a usability test?",
    tasks: [
      [
        "Which metric tracks successful checkout?",
        "",
        ["Number of colors", "Task completion"],
        1,
      ],
      [
        "Which change clarifies a vague button?",
        "",
        ["Name the action", "Add a shadow"],
        0,
      ],
    ],
  },
  {
    id: "figma",
    course: "UI/UX Design Fundamentals",
    title: "Figma Basics",
    summary:
      "A Figma component is a reusable design. Instances inherit changes from the main component.",
    example:
      "Create a primary button once and place instances on three screens. Update the shared corner radius in the main component.",
    prompt: "How would you keep buttons consistent across screens?",
    probe: "When would you override an instance label?",
    tasks: [
      [
        "Where should you edit all button corners?",
        "",
        ["Main component", "One detached copy"],
        0,
      ],
      [
        "Which layout adapts to longer text?",
        "",
        ["Fixed screenshot", "Auto layout"],
        1,
      ],
    ],
  },
  {
    id: "node",
    course: "Node.js Backend Development",
    title: "Node Basics",
    summary:
      "Node runs JavaScript outside the browser. Asynchronous operations let other work proceed during a wait.",
    example:
      "A server starts a file read and handles other requests. The callback processes the file when it is ready.",
    prompt: "Why use an asynchronous file read in a server?",
    probe: "What happens while the file is loading?",
    tasks: [
      [
        "Which call avoids a synchronous wait?",
        "",
        ["readFileSync", "readFile"],
        1,
      ],
      [
        "What can block the event loop?",
        "",
        ["Long CPU loop", "Waiting on a timer"],
        0,
      ],
    ],
  },
  {
    id: "express",
    course: "Node.js Backend Development",
    title: "Express API",
    summary:
      "Express matches an HTTP method and path to a handler. A route parameter captures part of the path.",
    example:
      "A request for slash books slash seven matches a book route with an ID. The handler reads seven from the route parameters.",
    prompt: "How does Express match a book request to a handler?",
    probe: "Where is the book ID available?",
    tasks: [
      [
        "Where is :id in /books/:id read?",
        "",
        ["req.params.id", "req.body.id"],
        0,
      ],
      ["Which method normally reads a book?", "", ["DELETE", "GET"], 1],
    ],
  },
  {
    id: "cloud",
    course: "AWS Cloud Practitioner",
    title: "Cloud Basics",
    summary:
      "Cloud computing provides resources on demand. Scaling changes capacity as workload changes.",
    example:
      "A ticket site adds instances during a sale. When demand falls it removes extra instances to limit costs.",
    prompt: "How would you handle a temporary traffic spike?",
    probe: "Why reduce capacity after the sale?",
    tasks: [
      [
        "Which action scales out?",
        "",
        ["Increase one CPU size", "Add instances"],
        1,
      ],
      [
        "Which action reduces unused compute?",
        "",
        ["Remove idle instances", "Duplicate every server"],
        0,
      ],
    ],
  },
  {
    id: "aws",
    course: "AWS Cloud Practitioner",
    title: "AWS Services Overview",
    summary:
      "AWS offers different services for different workloads. S3 stores objects and EC2 provides virtual machines.",
    example:
      "A photo app keeps images in an S3 bucket. A worker running on EC2 can resize uploaded photos.",
    prompt: "How would you split storage and processing for a photo app?",
    probe: "Which service should keep the original file?",
    tasks: [
      ["Where would you store uploaded images?", "", ["S3", "EC2 CPU"], 0],
      ["Which service provides virtual machines?", "", ["S3", "EC2"], 1],
    ],
  },
  {
    id: "regression",
    course: "Machine Learning A-Z",
    title: "Regression Models",
    summary:
      "Regression predicts a numerical value. A residual is the observed value minus the prediction.",
    example:
      "A model predicts a price of ninety and the actual price is one hundred. The residual is positive ten.",
    prompt: "How would you describe a regression error?",
    probe: "What does a positive residual mean?",
    tasks: [
      ["Actual 80, prediction 70. What is the residual?", "", ["-10", "10"], 1],
      [
        "Which target suits regression?",
        "",
        ["Monthly revenue", "Product category"],
        0,
      ],
    ],
  },
  {
    id: "classification",
    course: "Machine Learning A-Z",
    title: "Classification",
    summary:
      "Classification assigns a category to an example. A probability threshold can change the chosen label.",
    example:
      "A spam filter flags scores of zero point seven or more. A message scoring zero point eight is flagged.",
    prompt: "How does a threshold affect the labels a classifier assigns?",
    probe: "What changes if the threshold increases?",
    tasks: [
      [
        "Score 0.8, threshold 0.7. Which label applies?",
        "",
        ["Spam", "Not spam"],
        0,
      ],
      [
        "Which target suits classification?",
        "",
        ["Temperature", "Cat or dog"],
        1,
      ],
    ],
  },
  {
    id: "cpp",
    course: "C++ Programming Mastery",
    title: "C++ Basics",
    summary:
      "A C plus plus variable has a type. Integer division drops the fractional part toward zero.",
    example:
      "Divide seven by two using integers. The answer is three. Using a floating point operand gives three point five.",
    prompt: "Why can division give different answers in C++?",
    probe: "Which operand could you change to preserve fractions?",
    tasks: [
      ["What is 7 / 2 with integers?", "", ["3.5", "3"], 1],
      ["What is 7.0 / 2?", "", ["3.5", "3"], 0],
    ],
  },
  {
    id: "stl",
    course: "C++ Programming Mastery",
    title: "STL & Algorithms",
    summary:
      "The standard template library provides containers and algorithms. A vector stores a sequence that can grow.",
    example:
      "Append three, one and two to a vector. Sort from begin to end to put the smallest value first.",
    prompt: "How would you sort a vector with the standard library?",
    probe: "What does the end iterator represent?",
    tasks: [
      ["Which algorithm orders a vector?", "", ["std::sort", "std::count"], 0],
      ["Which method adds an item at the end?", "", ["clear", "push_back"], 1],
    ],
  },
  {
    id: "docker",
    course: "Docker & Kubernetes Bootcamp",
    title: "Docker Basics",
    summary:
      "An image packages an application and its dependencies. A container runs an instance of that image.",
    example:
      "Build one image for a web service. Start two containers from it to run two separate copies.",
    prompt: "How are a Docker image and a container related?",
    probe: "Can two containers share one image?",
    tasks: [
      ["What does docker build produce?", "", ["Running process", "Image"], 1],
      [
        "What survives container removal when kept separately?",
        "",
        ["Named volume", "Container writable layer"],
        0,
      ],
    ],
  },
  {
    id: "kubernetes",
    course: "Docker & Kubernetes Bootcamp",
    title: "Kubernetes Intro",
    summary:
      "Kubernetes manages application workloads. A deployment describes how many replicas should run.",
    example:
      "A deployment requests three replicas. If one pod disappears, the controller works to restore the desired count.",
    prompt: "How does Kubernetes recover a missing replica?",
    probe: "What does the desired count represent?",
    tasks: [
      ["Three requested, two ready. How many are missing?", "", ["1", "2"], 0],
      [
        "What provides a stable endpoint for pods?",
        "",
        ["Pod name", "Service"],
        1,
      ],
    ],
  },
  {
    id: "kotlin",
    course: "Android App Development with Kotlin",
    title: "Kotlin Basics",
    summary:
      "Kotlin distinguishes read only references from reassignable variables. Use val when the reference stays the same.",
    example:
      "A user ID stays fixed while a score changes after every round. Use val for the ID and var for the score.",
    prompt: "When should a Kotlin variable be declared with val?",
    probe: "Does val make every object immutable?",
    tasks: [
      ["Which declaration permits reassignment?", "", ["val", "var"], 1],
      ["Which type permits a null string?", "", ["String?", "String"], 0],
    ],
  },
  {
    id: "android",
    course: "Android App Development with Kotlin",
    title: "Android UI",
    summary:
      "A declarative Android interface describes what to show for the current state. Compose updates affected elements as state changes.",
    example:
      "A like button displays a count. Tapping it changes observable state and the label updates during recomposition.",
    prompt: "How does Compose update a changing label?",
    probe: "Which value should the button observe?",
    tasks: [
      [
        "What should drive the displayed count?",
        "",
        ["Observable state", "Static screenshot"],
        0,
      ],
      [
        "Which function displays a string in Compose?",
        "",
        ["Spacer", "Text"],
        1,
      ],
    ],
  },
  {
    id: "network",
    course: "Cybersecurity Fundamentals",
    title: "Network Security",
    summary:
      "Network security protects communication and limits unnecessary access. Encryption helps keep messages private in transit.",
    example:
      "A student opens the class portal over HTTPS. The browser checks the certificate before exchanging protected data.",
    prompt: "How does HTTPS help protect a student portal?",
    probe: "Why should the browser verify the certificate?",
    tasks: [
      ["What protects traffic in transit here?", "", ["Page layout", "TLS"], 1],
      [
        "Which principle limits access to required resources?",
        "",
        ["Least privilege", "Shared admin accounts"],
        0,
      ],
    ],
  },
  {
    id: "ethics",
    course: "Cybersecurity Fundamentals",
    title: "Ethical Hacking Intro",
    summary:
      "Responsible security testing starts with permission. The written scope defines what is allowed and when to stop.",
    example:
      "A school approves a review of a training app. A separate student records system stays outside that review.",
    prompt: "Why agree on scope before a security review?",
    probe: "What should happen when scope is unclear?",
    tasks: [
      [
        "What must come before a review?",
        "",
        ["Explicit authorization", "An assumption"],
        0,
      ],
      [
        "What should you do when scope is unclear?",
        "",
        ["Expand the review", "Pause and clarify"],
        1,
      ],
    ],
  },
  {
    id: "sql",
    course: "SQL & Database Management",
    title: "SQL Basics",
    summary:
      "A SQL select statement chooses columns. A where clause filters individual rows.",
    example:
      "Select student names from a table and keep rows with scores above eighty. A score of exactly eighty is excluded.",
    prompt: "How do you return only the names of qualifying students?",
    probe: "What changes if you include the boundary score?",
    tasks: [
      [
        "Which clause filters rows before grouping?",
        "",
        ["ORDER BY", "WHERE"],
        1,
      ],
      ["Does 80 meet score > 80?", "", ["No", "Yes"], 0],
    ],
  },
  {
    id: "joins",
    course: "SQL & Database Management",
    title: "Joins & Queries",
    summary:
      "A join connects related rows through a matching condition. A left join keeps every row from the left table.",
    example:
      "List students and their submissions. A left join keeps students who have not submitted and shows null for missing values.",
    prompt: "How do you keep students with no submissions in a report?",
    probe: "How would an inner join change the result?",
    tasks: [
      ["Which join keeps every left row?", "", ["LEFT JOIN", "INNER JOIN"], 0],
      ["What fills missing right side fields?", "", ["Always zero", "NULL"], 1],
    ],
  },
  {
    id: "ai",
    course: "Artificial Intelligence Basics",
    title: "What is AI?",
    summary:
      "Artificial intelligence includes systems that make predictions or decisions. Machine learning is one way to build these systems.",
    example:
      "A mail filter can use fixed rules or learn from labeled examples. The second approach learns patterns from data.",
    prompt: "How does a learned filter differ from a fixed rule?",
    probe: "What information do labeled examples provide?",
    tasks: [
      [
        "Which method learns from examples?",
        "",
        ["Fixed keyword rule", "Machine learning"],
        1,
      ],
      [
        "Which term covers a wider field?",
        "",
        ["Artificial intelligence", "Machine learning"],
        0,
      ],
    ],
  },
  {
    id: "ai-use",
    course: "Artificial Intelligence Basics",
    title: "AI Applications",
    summary:
      "An AI application connects an input to a useful output. Evaluation should reflect the actual task.",
    example:
      "A captioning tool turns speech into text. Compare its captions to a human transcript to measure errors.",
    prompt: "How would you evaluate automatic captions?",
    probe: "Why test with different speakers?",
    tasks: [
      [
        "What input does speech recognition use?",
        "",
        ["Audio", "A color palette"],
        0,
      ],
      [
        "What is a useful reference for captions?",
        "",
        ["Video file size", "Human transcript"],
        1,
      ],
    ],
  },
  {
    id: "mongo",
    course: "Full Stack MERN Bootcamp",
    title: "MongoDB Setup",
    summary:
      "MongoDB stores documents inside collections. A database can group several related collections.",
    example:
      "A learning app stores one document per course. A lessons array can hold the lessons for that course.",
    prompt: "How would you organize course information in MongoDB?",
    probe: "What belongs inside one course document?",
    tasks: [
      [
        "Where are related documents stored?",
        "",
        ["CSS file", "Collection"],
        1,
      ],
      [
        "Which field identifies a document by default?",
        "",
        ["_id", "title"],
        0,
      ],
    ],
  },
  {
    id: "mern",
    course: "Full Stack MERN Bootcamp",
    title: "React + Node Integration",
    summary:
      "A React client requests data from a Node server. Express handles the route and returns JSON for React to display.",
    example:
      "A course page requests the catalog. Express reads the records from MongoDB and React turns them into cards.",
    prompt: "Trace a course request from React to MongoDB and back.",
    probe: "Which layer should hold the database credentials?",
    tasks: [
      ["Which layer renders course cards?", "", ["React", "MongoDB"], 0],
      [
        "What does the API typically send to React?",
        "",
        ["Database password", "JSON"],
        1,
      ],
    ],
  },
];

export function lessonFor(course, lesson) {
  return lessons.find(
    (item) => item.course === course.title && item.title === lesson?.title,
  );
}
