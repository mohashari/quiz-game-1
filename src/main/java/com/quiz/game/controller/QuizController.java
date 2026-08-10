package com.quiz.game.controller;

import com.quiz.game.dto.QuizPlayDto;
import com.quiz.game.dto.QuizSummaryDto;
import com.quiz.game.dto.SubmissionDto;
import com.quiz.game.dto.SubmissionResultDto;
import com.quiz.game.model.Quiz;
import com.quiz.game.service.QuizService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/quizzes")
@CrossOrigin(origins = "*")
public class QuizController {

    private final QuizService quizService;

    public QuizController(QuizService quizService) {
        this.quizService = quizService;
    }

    @GetMapping
    public ResponseEntity<List<QuizSummaryDto>> getAllQuizzes() {
        return ResponseEntity.ok(quizService.getAllQuizzes());
    }

    @GetMapping("/categories")
    public ResponseEntity<List<String>> getCategories() {
        return ResponseEntity.ok(quizService.getCategories());
    }

    @GetMapping("/{id}")
    public ResponseEntity<QuizPlayDto> getQuizForPlay(@PathVariable Long id) {
        return quizService.getQuizForPlay(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/submit")
    public ResponseEntity<SubmissionResultDto> submitQuiz(
            @PathVariable Long id,
            @RequestBody SubmissionDto submission) {
        try {
            SubmissionResultDto result = quizService.submitQuiz(id, submission);
            return ResponseEntity.ok(result);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping
    public ResponseEntity<Quiz> createQuiz(@RequestBody Quiz quiz) {
        // Simple validation
        if (quiz.getTitle() == null || quiz.getTitle().trim().isEmpty() ||
            quiz.getCategory() == null || quiz.getCategory().trim().isEmpty() ||
            quiz.getQuestions() == null || quiz.getQuestions().isEmpty()) {
            return ResponseEntity.badRequest().build();
        }
        Quiz created = quizService.createQuiz(quiz);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteQuiz(@PathVariable Long id) {
        try {
            quizService.deleteQuiz(id);
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }
}
