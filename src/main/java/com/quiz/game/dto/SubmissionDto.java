package com.quiz.game.dto;

import java.util.List;

public record SubmissionDto(
    String username,
    List<AnswerDto> answers
) {}
