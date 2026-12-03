package com.ticketflow.user.service;

import com.ticketflow.user.model.User;
import com.ticketflow.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Duration;

/**
 * Şifre sıfırlama servisi.
 * - 6 haneli kod üretir ve e-mail ile gönderir.
 * - Kod Redis üzerinde 10 dakika geçerli olacak şekilde saklanır (TTL).
 * - Doğru kod girildiğinde şifreyi günceller.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class PasswordResetService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JavaMailSender mailSender;
    private final StringRedisTemplate redisTemplate;

    private static final String REDIS_PREFIX = "pwd_reset:";

    /* ------------------------------------------------------------------ */
    /*  1. Kod gönder                                                       */
    /* ------------------------------------------------------------------ */
    public void sendCode(String email) {
        // Kullanıcı var mı?
        userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Bu e-posta ile kayıtlı hesap bulunamadı."));

        // 6 haneli rastgele kod
        String code = String.valueOf((int)(Math.random() * 900000) + 100000);

        // Redis'e kaydet (10 dk TTL)
        redisTemplate.opsForValue().set(REDIS_PREFIX + email, code, Duration.ofMinutes(10));

        // Mail gönder
        sendEmail(email, code);
        log.info("Şifre sıfırlama kodu gönderildi: {}", email);
    }

    /* ------------------------------------------------------------------ */
    /*  2. Kodu doğrula ve şifreyi güncelle                                 */
    /* ------------------------------------------------------------------ */
    public void resetPassword(String email, String code, String newPassword) {
        String savedCode = redisTemplate.opsForValue().get(REDIS_PREFIX + email);

        if (savedCode == null) {
            throw new RuntimeException("Bu e-posta için geçerli bir doğrulama kodu bulunamadı veya süresi dolmuş.");
        }
        if (!savedCode.equals(code)) {
            throw new RuntimeException("Girdiğiniz doğrulama kodu hatalı.");
        }
        if (newPassword == null || newPassword.length() < 6) {
            throw new RuntimeException("Yeni şifre en az 6 karakter olmalıdır.");
        }

        // Şifreyi güncelle
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Kullanıcı bulunamadı."));
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        // Kodu sil
        redisTemplate.delete(REDIS_PREFIX + email);
        log.info("Şifre sıfırlandı: {}", email);
    }

    /* ------------------------------------------------------------------ */
    /*  Yardımcı: mail gönder                                              */
    /* ------------------------------------------------------------------ */
    private void sendEmail(String to, String code) {
        SimpleMailMessage msg = new SimpleMailMessage();
        msg.setTo(to);
        msg.setSubject("TicketFlow — Şifre Sıfırlama Kodunuz");
        msg.setText(
            "Merhaba,\n\n" +
            "TicketFlow hesabınız için şifre sıfırlama kodunuz:\n\n" +
            "  " + code + "\n\n" +
            "Bu kod 10 dakika geçerlidir.\n" +
            "Eğer bu işlemi siz yapmadıysanız, bu e-postayı görmezden gelin.\n\n" +
            "TicketFlow Ekibi"
        );
        mailSender.send(msg);
    }
}
