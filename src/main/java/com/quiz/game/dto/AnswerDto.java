package com.quiz.game.dto;

public record AnswerDto(
    Long questionId,
    int selectedOptionIndex
) {}
