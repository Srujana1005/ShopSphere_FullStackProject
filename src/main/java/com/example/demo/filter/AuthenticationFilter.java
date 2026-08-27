package com.example.demo.filter;

import java.io.IOException;
import java.util.Arrays;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import com.example.demo.entity.Role;
import com.example.demo.entity.Users;
import com.example.demo.repository.userRepository;
import com.example.demo.services.AuthService;

import jakarta.servlet.Filter;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletRequest;
import jakarta.servlet.ServletResponse;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class AuthenticationFilter implements Filter {

    private static final Logger logger =
            LoggerFactory.getLogger(AuthenticationFilter.class);

    private final AuthService authService;
    private final userRepository userRepository;

    // These endpoints do not require authentication
    private static final String[] UNAUTHENTICATED_PATHS = {
            "/api/users/register",
            "/api/auth/login"
    };

    public AuthenticationFilter(
            AuthService authService,
            userRepository userRepository) {

        System.out.println("Filter Started.");

        this.authService = authService;
        this.userRepository = userRepository;
    }

    @Override
    public void doFilter(
            ServletRequest request,
            ServletResponse response,
            FilterChain chain)
            throws IOException, ServletException {

        try {

            executeFilterLogic(
                    request,
                    response,
                    chain
            );

        } catch (Exception e) {

            logger.error(
                    "Unexpected error in AuthenticationFilter",
                    e
            );

            sendErrorResponse(
                    (HttpServletResponse) response,
                    HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                    "Internal server error"
            );
        }
    }

    private void executeFilterLogic(
            ServletRequest request,
            ServletResponse response,
            FilterChain chain)
            throws IOException, ServletException {

        HttpServletRequest httpRequest =
                (HttpServletRequest) request;

        HttpServletResponse httpResponse =
                (HttpServletResponse) response;

        String requestURI =
                httpRequest.getRequestURI();

        logger.info(
                "Request URI: {}",
                requestURI
        );

        // ==========================================
        // 1. HANDLE OPTIONS / CORS PREFLIGHT
        // ==========================================

        if (httpRequest.getMethod()
                .equalsIgnoreCase("OPTIONS")) {

            chain.doFilter(
                    request,
                    response
            );

            return;
        }

        // ==========================================
        // 2. ALLOW LOGIN AND REGISTRATION
        // ==========================================

        if (Arrays.asList(
                UNAUTHENTICATED_PATHS
        ).contains(requestURI)) {

            chain.doFilter(
                    request,
                    response
            );

            return;
        }

        // ==========================================
        // 3. DO NOT AUTHENTICATE /error
        // ==========================================

        if (requestURI.equals("/error")) {

            chain.doFilter(
                    request,
                    response
            );

            return;
        }

        // ==========================================
        // 4. GET JWT TOKEN FROM COOKIE
        // ==========================================

        String token =
                getAuthTokenFromCookies(
                        httpRequest
                );

        if (token == null) {

            logger.warn(
                    "No authToken cookie found"
            );

            sendErrorResponse(
                    httpResponse,
                    HttpServletResponse.SC_UNAUTHORIZED,
                    "Unauthorized: Missing token"
            );

            return;
        }

        System.out.println("TOKEN FOUND");

        // ==========================================
        // 5. VALIDATE JWT TOKEN
        // ==========================================

        boolean validToken =
                authService.validateToken(token);

        if (!validToken) {

            logger.warn(
                    "Invalid JWT token"
            );

            sendErrorResponse(
                    httpResponse,
                    HttpServletResponse.SC_UNAUTHORIZED,
                    "Unauthorized: Invalid token"
            );

            return;
        }

        System.out.println("TOKEN VALID");

        // ==========================================
        // 6. EXTRACT USERNAME
        // ==========================================

        String username =
                authService.extractUsername(token);

        System.out.println(
                "USERNAME: " + username
        );

        // ==========================================
        // 7. FIND USER
        // ==========================================

        Optional<Users> userOptional =
                userRepository.findByUsername(username);

        if (userOptional.isEmpty()) {

            sendErrorResponse(
                    httpResponse,
                    HttpServletResponse.SC_UNAUTHORIZED,
                    "Unauthorized: User not found"
            );

            return;
        }

        // ==========================================
        // 8. GET AUTHENTICATED USER
        // ==========================================

        Users authenticatedUser =
                userOptional.get();

        Role role =
                authenticatedUser.getRole();

        logger.info(
                "Authenticated User: {}, Role: {}",
                authenticatedUser.getUsername(),
                role
        );

       
     // ==========================================
     // 9. ADMIN AUTHORIZATION
     // ==========================================

     if (requestURI.startsWith("/admin/")
             && role != Role.ADMIN) {

         sendErrorResponse(
                 httpResponse,
                 HttpServletResponse.SC_FORBIDDEN,
                 "Forbidden: Admin access required"
         );

         return;
     }

     // ==========================================
     // 10. CUSTOMER / NORMAL API AUTHORIZATION
     // ==========================================

     // Allow both CUSTOMER and ADMIN to access /api endpoints
     if (requestURI.startsWith("/api/")
             && role != Role.CUSTOMER
             && role != Role.ADMIN) {

         sendErrorResponse(
                 httpResponse,
                 HttpServletResponse.SC_FORBIDDEN,
                 "Forbidden: Invalid user role"
         );

         return;
     }
        // ==========================================
        // 11. ATTACH USER TO REQUEST
        // ==========================================

        httpRequest.setAttribute(
                "authenticatedUser",
                authenticatedUser
        );

        System.out.println(
                "========== AUTHENTICATION PASSED =========="
        );

        // ==========================================
        // 12. CONTINUE TO CONTROLLER
        // ==========================================

        chain.doFilter(
                request,
                response
        );
    }

    // ==============================================
    // GET JWT TOKEN FROM COOKIE
    // ==============================================

    private String getAuthTokenFromCookies(
            HttpServletRequest request) {

        Cookie[] cookies =
                request.getCookies();

        if (cookies != null) {

            return Arrays.stream(cookies)

                    .filter(cookie ->
                            "authToken"
                                    .equals(
                                            cookie.getName()
                                    )
                    )

                    .map(Cookie::getValue)

                    .findFirst()

                    .orElse(null);
        }

        return null;
    }

    // ==============================================
    // ERROR RESPONSE
    // ==============================================

    private void sendErrorResponse(
            HttpServletResponse response,
            int statusCode,
            String message)
            throws IOException {

        response.setStatus(statusCode);

        response.setContentType(
                "application/json"
        );

        response.getWriter().write(
                "{\"error\":\""
                        + message
                        + "\"}"
        );
    }
}