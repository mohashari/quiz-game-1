package com.quiz.game.service;

import com.quiz.game.dto.*;
import com.quiz.game.model.Question;
import com.quiz.game.model.Quiz;
import com.quiz.game.model.QuizAttempt;
import com.quiz.game.repository.QuizAttemptRepository;
import com.quiz.game.repository.QuizRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@Transactional
public class QuizService {

    private final QuizRepository quizRepository;
    private final QuizAttemptRepository quizAttemptRepository;

    public QuizService(QuizRepository quizRepository, QuizAttemptRepository quizAttemptRepository) {
        this.quizRepository = quizRepository;
        this.quizAttemptRepository = quizAttemptRepository;
    }

    @PostConstruct
    public void init() {
        if (quizRepository.count() == 0) {
            seedDefaultQuizzes();
        }
    }

    private void seedDefaultQuizzes() {
        // Quiz 1: Java Programming
        List<Question> javaQuestions = new ArrayList<>();
        javaQuestions.add(new Question(
            "Which keyword is used to define a constant in Java?",
            List.of("const", "final", "static", "stable"),
            1
        ));
        javaQuestions.add(new Question(
            "What is the default value of a local variable in Java?",
            List.of("null", "0", "false", "None of the above (must be explicitly initialized)"),
            3
        ));
        javaQuestions.add(new Question(
            "Which garbage collector became the default in JDK 9?",
            List.of("Serial Garbage Collector", "Parallel Garbage Collector", "G1 Garbage Collector", "CMS Garbage Collector"),
            2
        ));
        javaQuestions.add(new Question(
            "What is the size of a double variable in Java?",
            List.of("2 bytes (16 bits)", "4 bytes (32 bits)", "8 bytes (64 bits)", "16 bytes (128 bits)"),
            2
        ));
        javaQuestions.add(new Question(
            "Which method is used to start a thread execution?",
            List.of("run()", "start()", "init()", "execute()"),
            1
        ));
        Quiz javaQuiz = new Quiz("Java Programming", "Test your knowledge of Core Java, JVM internals, and fundamentals.", "Technology", "Medium", javaQuestions);

        // Quiz 2: General Science
        List<Question> scienceQuestions = new ArrayList<>();
        scienceQuestions.add(new Question(
            "What is the chemical symbol for Water?",
            List.of("CO2", "H2O", "NaCl", "O2"),
            1
        ));
        scienceQuestions.add(new Question(
            "Which planet is commonly known as the Red Planet?",
            List.of("Venus", "Jupiter", "Saturn", "Mars"),
            3
        ));
        scienceQuestions.add(new Question(
            "What is the primary function of the Mitochondria in a cell?",
            List.of("Protein synthesis", "Energy production (ATP)", "Cell division control", "Waste disposal"),
            1
        ));
        scienceQuestions.add(new Question(
            "Approximately how long does it take for light from the Sun to reach Earth?",
            List.of("8 seconds", "8 minutes", "8 hours", "8 days"),
            1
        ));
        Quiz scienceQuiz = new Quiz("General Science", "An easy science quiz covering chemistry, astronomy, and biology basics.", "Science", "Easy", scienceQuestions);

        // Quiz 3: World History
        List<Question> historyQuestions = new ArrayList<>();
        historyQuestions.add(new Question(
            "In which year did the Titanic sink in the North Atlantic Ocean?",
            List.of("1912", "1915", "1920", "1908"),
            0
        ));
        historyQuestions.add(new Question(
            "Who was the first official Emperor of the Roman Empire?",
            List.of("Julius Caesar", "Augustus", "Nero", "Marcus Aurelius"),
            1
        ));
        historyQuestions.add(new Question(
            "Which treaty officially brought an end to World War I?",
            List.of("Treaty of Versailles", "Treaty of Paris", "Treaty of Utrecht", "Treaty of Ghent"),
            0
        ));
        historyQuestions.add(new Question(
            "Who was the first person to step on the Moon in 1969?",
            List.of("Buzz Aldrin", "Neil Armstrong", "Yuri Gagarin", "Michael Collins"),
            1
        ));
        Quiz historyQuiz = new Quiz("World History", "Challenge yourself with deep historical events, famous figures, and treaties.", "History", "Hard", historyQuestions);

        quizRepository.save(javaQuiz);
        quizRepository.save(scienceQuiz);
        quizRepository.save(historyQuiz);
    }

    public List<QuizSummaryDto> getAllQuizzes() {
        return quizRepository.findAll().stream()
                .map(q -> new QuizSummaryDto(
                        q.getId(),
                        q.getTitle(),
                        q.getDescription(),
                        q.getCategory(),
                        q.getDifficulty(),
                        q.getQuestions().size()
                ))
                .collect(Collectors.toList());
    }

    public Optional<QuizPlayDto> getQuizForPlay(Long id) {
        return quizRepository.findById(id)
                .map(q -> new QuizPlayDto(
                        q.getId(),
                        q.getTitle(),
                        q.getDescription(),
                        q.getCategory(),
                        q.getDifficulty(),
                        q.getQuestions().stream()
                                .map(question -> new QuestionPlayDto(
                                        question.getId(),
                                        question.getText(),
                                        question.getOptions()
                                ))
                                .collect(Collectors.toList())
                ));
    }

    public SubmissionResultDto submitQuiz(Long quizId, SubmissionDto submission) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new IllegalArgumentException("Quiz not found with id: " + quizId));

        Map<Long, Question> questionMap = quiz.getQuestions().stream()
                .collect(Collectors.toMap(Question::getId, Function.identity()));

        int correctCount = 0;
        List<QuestionResultDto> results = new ArrayList<>();

        for (AnswerDto answer : submission.answers()) {
            Question question = questionMap.get(answer.questionId());
            if (question != null) {
                boolean isCorrect = question.getCorrectOptionIndex() == answer.selectedOptionIndex();
                if (isCorrect) {
                    correctCount++;
                }
                results.add(new QuestionResultDto(
                        question.getId(),
                        question.getText(),
                        question.getOptions(),
                        answer.selectedOptionIndex(),
                        question.getCorrectOptionIndex(),
                        isCorrect
                ));
            }
        }

        // Handle unanswered questions in the quiz
        for (Question question : quiz.getQuestions()) {
            boolean answered = submission.answers().stream()
                    .anyMatch(a -> a.questionId().equals(question.getId()));
            if (!answered) {
                results.add(new QuestionResultDto(
                        question.getId(),
                        question.getText(),
                        question.getOptions(),
                        -1, // -1 means unanswered
                        question.getCorrectOptionIndex(),
                        false
                ));
            }
        }

        int totalQuestions = quiz.getQuestions().size();
        int score = totalQuestions > 0 ? (int) Math.round(((double) correctCount / totalQuestions) * 100) : 0;

        // Clean up username if blank
        String username = submission.username();
        if (username == null || username.trim().isEmpty()) {
            username = "Anonymous Player";
        } else {
            username = username.trim();
        }

        // Save Attempt to database for leaderboard
        QuizAttempt attempt = new QuizAttempt(
                username,
                quiz.getId(),
                quiz.getTitle(),
                score,
                totalQuestions,
                correctCount,
                LocalDateTime.now()
        );
        quizAttemptRepository.save(attempt);

        return new SubmissionResultDto(
                username,
                quiz.getId(),
                quiz.getTitle(),
                score,
                totalQuestions,
                correctCount,
                results
        );
    }

    public Quiz createQuiz(Quiz quiz) {
        // Enforce bidirectional relationship constraint check if any
        return quizRepository.save(quiz);
    }

    public void deleteQuiz(Long id) {
        quizRepository.deleteById(id);
    }

    public List<QuizAttempt> getLeaderboard() {
        return quizAttemptRepository.findTop10ByOrderByScoreDescCompletedAtAsc();
    }

    public List<QuizAttempt> getQuizLeaderboard(Long quizId) {
        return quizAttemptRepository.findTop10ByQuizIdOrderByScoreDescCompletedAtAsc(quizId);
    }

    public List<String> getCategories() {
        return quizRepository.findDistinctCategories();
    }
}
