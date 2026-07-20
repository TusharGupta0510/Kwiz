package com.mxkahoot.quiz.dto;

public record MediaUploadResponse(String url, String filename, long sizeBytes, String contentType) {}
