package com.example.demo.controllers;

import java.util.HashMap;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.dto.LoginRequest;
import com.example.demo.entity.Users;
import com.example.demo.services.AuthService;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;

@RestController
@CrossOrigin(
        origins = "http://localhost:5174",
        allowCredentials = "true"
)
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody LoginRequest loginRequest,
            HttpServletResponse response) {

        try {

            Users user =
                    authService.authenticate(
                            loginRequest.getUsername(),
                            loginRequest.getPassword()
                    );

            String token =
                    authService.generateToken(user);

            Cookie cookie =
                    new Cookie(
                            "authToken",
                            token
                    );

            cookie.setHttpOnly(true);

            cookie.setSecure(false);

            cookie.setPath("/");

            cookie.setMaxAge(3600);

            response.addCookie(cookie);

            Map<String, Object> responseBody =
                    new HashMap<>();

            responseBody.put(
                    "message",
                    "Login successful"
            );

            responseBody.put(
                    "role",
                    user.getRole().name()
            );

            responseBody.put(
                    "username",
                    user.getUsername()
            );

            return ResponseEntity.ok(
                    responseBody
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(
                            Map.of(
                                    "error",
                                    e.getMessage()
                            )
                    );
        }
    }
}