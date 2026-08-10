package com.quiz.game.dto;

import java.util.List;

public record SubmissionResultDto(
    String username,
    Long quizId,
    String quizTitle,
    int score,
    int totalQuestions,
    int correctAnswers,
    List<QuestionResultDto> questionResults
) {}
