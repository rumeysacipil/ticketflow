package com.ticketflow.notification.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class MailService {

    private final JavaMailSender mailSender;

    public void sendTicketConfirmation(String toEmail, String bookingId,
                                       String seatCode, String eventName, String eventDate) {
        SimpleMailMessage msg = new SimpleMailMessage();
        msg.setTo(toEmail);
        msg.setSubject("Biletiniz Onaylandı 🎟️ — " + eventName);
        msg.setText(
            "Merhaba,\n\n" +
            "Biletiniz başarıyla satın alındı. İşte rezervasyon detaylarınız:\n\n" +
            "🎭 Etkinlik   : " + eventName + "\n" +
            "📅 Tarih      : " + eventDate + "\n" +
            "💺 Koltuk     : " + seatCode + "\n" +
            "📋 Rezervasyon: " + bookingId + "\n\n" +
            "Biletinizi etkinlik girişinde göstermeniz yeterlidir.\n" +
            "İyi eğlenceler!\n\n" +
            "TicketFlow Ekibi"
        );
        mailSender.send(msg);
        log.info("Bilet onay maili gönderildi: {}", toEmail);
    }

    public void sendPaymentFailedMail(String toEmail) {
        SimpleMailMessage msg = new SimpleMailMessage();
        msg.setTo(toEmail);
        msg.setSubject("Ödeme Başarısız — TicketFlow");
        msg.setText("Ödemeniz işlenemedi. Lütfen tekrar deneyin veya başka bir kart kullanın.");
        mailSender.send(msg);
        log.info("Ödeme başarısız maili gönderildi: {}", toEmail);
    }
}
