package com.quiz.game.dto;

public record QuizSummaryDto(
    Long id,
    String title,
    String description,
    String category,
    String difficulty,
    int numberOfQuestions
) {}
