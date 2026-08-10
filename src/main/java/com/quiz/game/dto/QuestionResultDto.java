package com.quiz.game.dto;

import java.util.List;

public record QuestionResultDto(
    Long questionId,
    String questionText,
    List<String> options,
    int selectedOptionIndex,
    int correctOptionIndex,
    boolean isCorrect
) {}
