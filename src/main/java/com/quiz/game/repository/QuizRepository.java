package com.quiz.game.repository;

import com.quiz.game.model.Quiz;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import org.springframework.data.jpa.repository.Query;
import java.util.List;

@Repository
public interface QuizRepository extends JpaRepository<Quiz, Long> {
    @Query("SELECT DISTINCT q.category FROM Quiz q")
    List<String> findDistinctCategories();
}
