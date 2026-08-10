package com.quiz.game.dto;

import java.util.List;

public record QuestionPlayDto(
    Long id,
    String text,
    List<String> options
) {}
