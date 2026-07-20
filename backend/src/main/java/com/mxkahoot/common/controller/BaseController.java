package com.mxkahoot.common.controller;

import com.mxkahoot.common.dto.ApiResponse;
import com.mxkahoot.common.dto.PagedResponse;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

public abstract class BaseController {

    protected <T> ResponseEntity<ApiResponse<T>> ok(T data) {
        return ResponseEntity.ok(ApiResponse.success(data));
    }

    protected <T> ResponseEntity<ApiResponse<T>> created(T data) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(data));
    }

    protected ResponseEntity<ApiResponse<Void>> noContent() {
        return ResponseEntity.status(HttpStatus.NO_CONTENT).body(ApiResponse.success(null));
    }

    protected <T> ResponseEntity<ApiResponse<PagedResponse<T>>> paged(Page<T> page) {
        return ResponseEntity.ok(ApiResponse.success(PagedResponse.of(page)));
    }
}
