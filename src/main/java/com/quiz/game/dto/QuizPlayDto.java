package com.quiz.game.dto;

import java.util.List;

public record QuizPlayDto(
    Long id,
    String title,
    String description,
    String category,
    String difficulty,
    List<QuestionPlayDto> questions
) {}
