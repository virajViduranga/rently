package com.rently.rently_backend.exception;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApiErrorResponse {
    private boolean success;
    private String errorCode;
    private String message;
    private Map<String, String> fieldErrors;
    private String path;
    private Instant timestamp;
}

