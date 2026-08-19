package com.example.demo.controllers;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.entity.Users;
import com.example.demo.services.userService;

import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/users")
public class userController {

    private final userService userService;

    @Autowired
    public userController(userService userService) {
        this.userService = userService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(
            @RequestBody Users user) {

        try {

            Users registeredUser =
                    userService.registerUser(user);

            return ResponseEntity.ok(
                    Map.of(
                            "message",
                            "User registered successfully",

                            "user",
                            registeredUser
                    )
            );

        } catch (RuntimeException e) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            Map.of(
                                    "error",
                                    e.getMessage()
                            )
                    );
        }
    }

    @GetMapping("/profile")
    public ResponseEntity<?> getProfile(
            HttpServletRequest request) {

        System.out.println(
                "========== PROFILE CONTROLLER REACHED =========="
        );

        Users user =
                (Users) request.getAttribute(
                        "authenticatedUser"
                );

        if (user == null) {

            System.out.println(
                    "USER ATTRIBUTE IS NULL"
            );

            return ResponseEntity
                    .status(401)
                    .body(
                            Map.of(
                                    "error",
                                    "User not authenticated"
                            )
                    );
        }

        System.out.println(
                "PROFILE USER: "
                        + user.getUsername()
        );

        return ResponseEntity.ok(
                Map.of(
                        "user_id",
                        user.getUser_id(),

                        "username",
                        user.getUsername(),

                        "email",
                        user.getEmail(),

                        "role",
                        user.getRole().name()
                )
        );
    }
}