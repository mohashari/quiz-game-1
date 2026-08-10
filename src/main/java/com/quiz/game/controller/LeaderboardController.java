package com.quiz.game.controller;

import com.quiz.game.model.QuizAttempt;
import com.quiz.game.service.QuizService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/leaderboard")
@CrossOrigin(origins = "*")
public class LeaderboardController {

    private final QuizService quizService;

    public LeaderboardController(QuizService quizService) {
        this.quizService = quizService;
    }

    @GetMapping
    public ResponseEntity<List<QuizAttempt>> getGlobalLeaderboard() {
        return ResponseEntity.ok(quizService.getLeaderboard());
    }

    @GetMapping("/quiz/{quizId}")
    public ResponseEntity<List<QuizAttempt>> getQuizLeaderboard(@PathVariable Long quizId) {
        return ResponseEntity.ok(quizService.getQuizLeaderboard(quizId));
    }
}
