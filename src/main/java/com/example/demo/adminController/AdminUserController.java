package com.example.demo.adminController;

import java.util.HashMap;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.adminService.AdminUserService;
import com.example.demo.entity.Users;

@RestController
@RequestMapping("/admin/user")
public class AdminUserController {

    private final AdminUserService adminUserService;

    public AdminUserController(AdminUserService adminUserService) {
        this.adminUserService = adminUserService;
    }

    // =====================================================
    // GET USER BY ID
    // =====================================================

    @GetMapping("/getbyid/{userId}")
    public ResponseEntity<?> getUserById(
            @PathVariable Integer userId) {

        try {

            Users user =
                    adminUserService.getUserById(userId);

            return ResponseEntity.ok(user);

        } catch (IllegalArgumentException e) {

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(Map.of(
                            "error",
                            e.getMessage()
                    ));

        } catch (Exception e) {

            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of(
                            "error",
                            "Something went wrong"
                    ));
        }
    }

    // =====================================================
    // UPDATE USER
    // =====================================================

    @PutMapping("/modify")
    public ResponseEntity<?> modifyUser(
            @RequestBody Map<String, Object> userRequest) {

        try {

            Integer userId =
                    Integer.valueOf(
                            String.valueOf(
                                    userRequest.get("userId")
                            )
                    );

            String username =
                    (String) userRequest.get("username");

            String email =
                    (String) userRequest.get("email");

            String role =
                    (String) userRequest.get("role");

            Users updatedUser =
                    adminUserService.modifyUser(
                            userId,
                            username,
                            email,
                            role
                    );

            Map<String, Object> response =
                    new HashMap<>();

            response.put(
                    "userId",
                    updatedUser.getUser_id()
            );

            response.put(
                    "username",
                    updatedUser.getUsername()
            );

            response.put(
                    "email",
                    updatedUser.getEmail()
            );

            response.put(
                    "role",
                    updatedUser.getRole().name()
            );

            response.put(
                    "createdAt",
                    updatedUser.getCreatedAt()
            );

            response.put(
                    "updatedAt",
                    updatedUser.getUpdatedAt()
            );

            return ResponseEntity.ok(response);

        } catch (IllegalArgumentException e) {

            return ResponseEntity
                    .status(HttpStatus.BAD_REQUEST)
                    .body(Map.of(
                            "error",
                            e.getMessage()
                    ));

        } catch (Exception e) {

            return ResponseEntity
                    .status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of(
                            "error",
                            "Something went wrong"
                    ));
        }
    }
}