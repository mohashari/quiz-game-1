package com.quiz.game.repository;

import com.quiz.game.model.QuizAttempt;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuizAttemptRepository extends JpaRepository<QuizAttempt, Long> {
    
    // Fetch the top 10 attempts sorted by highest score first, then earliest completion time
    List<QuizAttempt> findTop10ByOrderByScoreDescCompletedAtAsc();
    
    // Fetch attempts for a specific quiz
    List<QuizAttempt> findTop10ByQuizIdOrderByScoreDescCompletedAtAsc(Long quizId);
}
