# TriviaVault | The Ultimate Quiz Experience

TriviaVault is a beautiful, highly useful, functional, and complete fullstack Quiz Game application. Built with a robust **Spring Boot (Java 21)** backend, **H2 Database**, and a futuristic **Vanilla HTML/CSS/JS (Glassmorphic)** frontend, it allows users to play structured quizzes with countdown timers, view persistent global leaderboards, and dynamically create custom quizzes via an interactive form.

---

## System Architecture

```mermaid
graph TD
    %% User interactions
    User((Player)) -->|Browses & Plays| WebUI[HTML5/CSS3/JS Single Page App]
    
    %% Frontend and Backend communications
    WebUI -->|REST HTTP Requests| RestControllers[Spring Boot RestControllers]
    
    subgraph Backend [Java 21 Spring Boot Backend]
        RestControllers -->|Quiz & Leaderboard API| QuizController[QuizController]
        RestControllers -->|Leaderboard API| LeaderboardController[LeaderboardController]
        
        QuizController -->|DTO Mapping & Validation| QuizService[QuizService]
        LeaderboardController -->|Fetch Scores| QuizService
        
        QuizService -->|Entity Operations| QuizRepo[QuizRepository]
        QuizService -->|Leaderboard Ranking| AttemptRepo[QuizAttemptRepository]
    end
    
    subgraph Data [Persistence Layer]
        QuizRepo -->|JPA / Hibernate| H2DB[(In-Memory H2 Database)]
        AttemptRepo -->|JPA / Hibernate| H2DB
    end

    %% Flow of gameplay submission
    WebUI -->|Submit JSON Answers| QuizController
    QuizService -->|Evaluate & Grade| GradedRes[Compile Score & Save Attempt]
    GradedRes -->|Persist Attempt| AttemptRepo
    GradedRes -->|Return Graded JSON| WebUI
```

---

## 1. Tutorial: Getting Started

Follow this step-by-step introduction to launch your first game and create your custom quiz.

### Step 1: Run the Application
Open your terminal, navigate to the project directory, and start the application. (For detailed commands, see the **How-To Guide** below).
When the backend starts up, it automatically seeds three default quizzes: **Java Programming**, **General Science**, and **World History**.

### Step 2: Access the Dashboard
Open your browser and navigate to:
```
http://localhost:8080
```
You will be greeted by a gorgeous, glassmorphic dark-themed hero section. In the top right corner, input your desired nickname (e.g., `QuizMaster`). It will automatically save in your browser's local storage.

### Step 3: Play a Quiz
1. Click **Play** on the **Java Programming** card.
2. The game view will fade in. You have **15 seconds** per question. Watch the glowing status bar count down!
3. Select an answer. The option will highlight violet. Click **Next Question**.
4. Once you answer all questions, you'll immediately see your final score dynamically drawn in a circular progress ring, alongside your ranked points (+10 per correct answer).
5. Click **Dashboard** to return. Check the leaderboard on the right sidebar—your nickname and score are now immortalized there!

### Step 4: Create a Custom Quiz
1. Click the **Create Quiz** button in the hero area.
2. Fill out the **Quiz Details** (Title, Category, Difficulty, and Description).
3. Click **Add Question** to append as many questions as you'd like.
4. Input the question text, 4 choices, and select the correct option from the dropdown menu.
5. Click **Save Quiz**. You will receive a success notification, the form will close, and your new quiz will appear instantly on the dashboard under its category tab!

---

## 2. How-To Guide

Practical guides for operating and customizing TriviaVault.

### How to Build and Run the App
TriviaVault requires **Java 21** or later. A portable Apache Maven 3.9+ installation can be used.

#### Build the Project:
```bash
# Clean and compile sources
./mvnw clean compile

# Packages the application into a single executable JAR file
./mvnw clean package
```

#### Run the Server:
```bash
# Run the Spring Boot server directly
./mvnw spring-boot:run
```
Once the server displays `Started QuizGameApplication in X seconds`, the app is ready.

### How to Inspect the Database (H2 Console)
Since the database is an in-memory SQL database, you can inspect it in real-time.
1. Make sure the application is running.
2. In your browser, go to: `http://localhost:8080/h2-console`
3. Enter the JDBC URL: `jdbc:h2:mem:quizdb`
4. Leave username as `sa` and password blank.
5. Click **Connect**. You can now query `QUIZZES`, `QUESTIONS`, and `QUIZ_ATTEMPTS` tables using standard SQL.

### How to Customize seeded Quizzes
To change the quizzes pre-loaded on startup:
1. Open the file [QuizService.java](file:///home/muklis/Documents/exploring/PROJECTS/quiz-game-1/src/main/java/com/quiz/game/service/QuizService.java).
2. Locate the private `seedDefaultQuizzes()` method.
3. Modify the list of `Question` parameters or append another `Quiz` instance using `quizRepository.save(newQuiz)`.
4. Restart the server.

---

## 3. Reference

Technical description of API endpoints, database schemas, and configuration parameters.

### API Endpoints Reference

| Method | Endpoint | Description | Payload Example / Response |
| :--- | :--- | :--- | :--- |
| **GET** | `/api/quizzes` | Fetch summaries of all available quizzes. | Returns array of `QuizSummaryDto` (excludes questions). |
| **GET** | `/api/quizzes/{id}` | Fetch questions for the given quiz. | Returns `QuizPlayDto` (excludes correct option index). |
| **POST** | `/api/quizzes` | Create a new custom quiz. | Accepts `Quiz` JSON body. Returns `201 Created`. |
| **DELETE** | `/api/quizzes/{id}` | Delete a quiz. | Returns `204 No Content`. |
| **POST** | `/api/quizzes/{id}/submit` | Grade play session and save attempt. | Accepts `{ username: String, answers: [...] }`. Returns `SubmissionResultDto`. |
| **GET** | `/api/leaderboard` | Get top 10 global leaderboard scores. | Returns array of `QuizAttempt` sorted by highest score. |

### DTO Payload Definitions

#### Submission Payload (`POST /api/quizzes/{id}/submit`)
```json
{
  "username": "CodingNinja",
  "answers": [
    { "questionId": 1, "selectedOptionIndex": 1 },
    { "questionId": 2, "selectedOptionIndex": 3 }
  ]
}
```

#### Graded Result Response
```json
{
  "username": "CodingNinja",
  "quizId": 1,
  "quizTitle": "Java Programming",
  "score": 100,
  "totalQuestions": 2,
  "correctAnswers": 2,
  "questionResults": [
    {
      "questionId": 1,
      "questionText": "Which keyword is used to define a constant in Java?",
      "options": ["const", "final", "static", "stable"],
      "selectedOptionIndex": 1,
      "correctOptionIndex": 1,
      "isCorrect": true
    }
  ]
}
```

### Main Technologies & Dependencies
* **JDK Version**: OpenJDK 21
* **Framework**: Spring Boot 3.3.2 (Spring MVC, Spring Data JPA)
* **Database**: In-Memory H2 Database
* **UI Libraries**: FontAwesome (CDN) for vector icons, Google Fonts (Outfit).

---

## 4. Explanation

Design decisions, security layers, and architectural descriptions.

### Design Decisions: Monolithic Executable Jar
Rather than separating the frontend and backend into two repositories, the frontend assets (`index.html`, `style.css`, `app.js`) are placed inside `src/main/resources/static/`. This matches Spring Boot's resource-handling defaults.
* **Benefit**: The entire project builds into a single self-contained `.jar` file. Deployments require no Node.js processes or proxy setup, which is highly efficient.

### Anti-Cheating Security Design
When a player loads a quiz to play, fetching the correct answers in the response would allow players to open the browser inspect tool (Network tab) and see correct choices.
* **Mitigation**: We split the data transfer objects:
  - `QuizPlayDto` maps the quiz but filters out the correct answer indexes before sending questions to the client browser.
  - The client only receives the text and options list.
  - The submission answers are packaged in a `SubmissionDto` and graded strictly on the server-side in `QuizService.java` using JPA records. The client only sees correct answer indices *after* completing submission.

### Database Strategy
H2 Database is selected because it runs completely in-memory, requiring zero setup (no docker, mysql database servers, or configuration files). When the application exits, the database is cleared. To persist scores between restarts, the connection string in `application.properties` can easily be changed from `jdbc:h2:mem:quizdb` to file mode `jdbc:h2:./data/quizdb`.
