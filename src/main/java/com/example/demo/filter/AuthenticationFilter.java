
package com.example.demo.filter;

import java.io.IOException;
import java.util.Arrays;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.example.demo.entity.Role;
import com.example.demo.entity.Users;
import com.example.demo.repository.userRepository;
import com.example.demo.services.AuthService;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class AuthenticationFilter extends OncePerRequestFilter {

    private static final Logger logger =
            LoggerFactory.getLogger(AuthenticationFilter.class);

    private final AuthService authService;
    private final userRepository userRepository;

    public AuthenticationFilter(
            AuthService authService,
            userRepository userRepository) {

        this.authService = authService;
        this.userRepository = userRepository;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {

        String path = request.getServletPath();

        return request.getMethod().equalsIgnoreCase("OPTIONS")
                || path.equals("/healthz")
                || path.equals("/api/auth/login")
                || path.equals("/api/users/register")
                || path.equals("/error");
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        Users authenticatedUser;

        try {
            // 1. Get JWT from cookie
            String token = getAuthTokenFromCookies(request);

            if (token == null || token.isBlank()) {
                sendErrorResponse(
                        response,
                        HttpServletResponse.SC_UNAUTHORIZED,
                        "Authentication required"
                );
                return;
            }

            // 2. Validate JWT
            if (!authService.validateToken(token)) {
                sendErrorResponse(
                        response,
                        HttpServletResponse.SC_UNAUTHORIZED,
                        "Invalid or expired session"
                );
                return;
            }

            // 3. Extract username
            String username = authService.extractUsername(token);

            // 4. Find user
            Optional<Users> userOptional =
                    userRepository.findByUsername(username);

            if (userOptional.isEmpty()) {
                sendErrorResponse(
                        response,
                        HttpServletResponse.SC_UNAUTHORIZED,
                        "User not found"
                );
                return;
            }

            authenticatedUser = userOptional.get();

            Role role = authenticatedUser.getRole();

            if (role == null) {
                sendErrorResponse(
                        response,
                        HttpServletResponse.SC_FORBIDDEN,
                        "Invalid user role"
                );
                return;
            }

            // 5. Admin authorization
            String path = request.getServletPath();

            if (path.startsWith("/admin/")
                    && role != Role.ADMIN) {

                sendErrorResponse(
                        response,
                        HttpServletResponse.SC_FORBIDDEN,
                        "Admin access required"
                );
                return;
            }

            // 6. API authorization
            if (path.startsWith("/api/")
                    && role != Role.CUSTOMER
                    && role != Role.ADMIN) {

                sendErrorResponse(
                        response,
                        HttpServletResponse.SC_FORBIDDEN,
                        "Invalid user role"
                );
                return;
            }

            // 7. Attach authenticated user
            request.setAttribute(
                    "authenticatedUser",
                    authenticatedUser
            );

        } catch (RuntimeException e) {

            logger.error("Authentication filter processing failed", e);

            sendErrorResponse(
                    response,
                    HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                    "Authentication processing failed"
            );
            return;
        }

        // 8. Continue request outside authentication try-catch
        filterChain.doFilter(request, response);
    }

    private String getAuthTokenFromCookies(
            HttpServletRequest request) {

        Cookie[] cookies = request.getCookies();

        if (cookies == null) {
            return null;
        }

        return Arrays.stream(cookies)
                .filter(cookie -> "authToken".equals(cookie.getName()))
                .map(Cookie::getValue)
                .findFirst()
                .orElse(null);
    }

    private void sendErrorResponse(
            HttpServletResponse response,
            int statusCode,
            String message) throws IOException {

        response.setStatus(statusCode);
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");

        response.getWriter().write(
                "{\"error\":\"" + message + "\"}"
        );
    }
}
