package com.example.demo.adminService;

import java.util.Optional;

import org.springframework.stereotype.Service;

import com.example.demo.entity.Role;
import com.example.demo.entity.Users;
import com.example.demo.repository.JWTTokenRepository;
import com.example.demo.repository.userRepository;

import jakarta.transaction.Transactional;

@Service
public class AdminUserService {

    private final userRepository userRepository;

    private final JWTTokenRepository jwtTokenRepository;

    public AdminUserService(
            userRepository userRepository,
            JWTTokenRepository jwtTokenRepository) {

        this.userRepository = userRepository;

        this.jwtTokenRepository =
                jwtTokenRepository;
    }

    // =====================================================
    // GET USER BY ID
    // =====================================================

    public Users getUserById(Integer userId) {

        if (userId == null) {

            throw new IllegalArgumentException(
                    "User ID is required"
            );
        }

        return userRepository
                .findById(userId)
                .orElseThrow(
                        () -> new IllegalArgumentException(
                                "User not found"
                        )
                );
    }

    // =====================================================
    // UPDATE USER
    // =====================================================

    @Transactional
    public Users modifyUser(
            Integer userId,
            String username,
            String email,
            String role) {

        // -------------------------------------------------
        // FIND USER
        // -------------------------------------------------

        Optional<Users> userOptional =
                userRepository.findById(userId);

        if (userOptional.isEmpty()) {

            throw new IllegalArgumentException(
                    "User not found"
            );
        }

        Users existingUser =
                userOptional.get();

        // -------------------------------------------------
        // UPDATE USERNAME
        // -------------------------------------------------

        if (username != null
                && !username.trim().isEmpty()) {

            existingUser.setUsername(
                    username.trim()
            );
        }

        // -------------------------------------------------
        // UPDATE EMAIL
        // -------------------------------------------------

        if (email != null
                && !email.trim().isEmpty()) {

            existingUser.setEmail(
                    email.trim()
            );
        }

        // -------------------------------------------------
        // UPDATE ROLE
        // -------------------------------------------------

        if (role != null
                && !role.trim().isEmpty()) {

            try {

                existingUser.setRole(
                        Role.valueOf(
                                role.trim().toUpperCase()
                        )
                );

            } catch (IllegalArgumentException e) {

                throw new IllegalArgumentException(
                        "Invalid role: " + role
                );
            }
        }

        // -------------------------------------------------
        // INVALIDATE OLD JWT TOKENS
        // -------------------------------------------------

        jwtTokenRepository.deleteByUserId(
                userId
        );

        // -------------------------------------------------
        // SAVE USER
        // -------------------------------------------------

        return userRepository.save(
                existingUser
        );
    }
}