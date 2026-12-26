package com.lifedashboard.finance;

import com.lifedashboard.common.error.ApiException;
import com.lifedashboard.user.UserCalendars;
import java.time.YearMonth;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
class BillService {

    private final BillRepository repository;
    private final TransactionRepository transactions;
    private final MoneyRules rules;
    private final UserCalendars calendars;

    BillService(BillRepository repository, TransactionRepository transactions, MoneyRules rules,
            UserCalendars calendars) {
        this.repository = repository;
        this.transactions = transactions;
        this.rules = rules;
        this.calendars = calendars;
    }

    List<BillResponse> list(UUID userId) {
        YearMonth month = currentMonth(userId);
        Set<UUID> paid = transactions
                .findByUserIdAndDateBetweenOrderByDateDescCreatedAtDesc(userId, month.atDay(1), month.atEndOfMonth())
                .stream().filter(t -> t.getBillId() != null).map(Transaction::getBillId).collect(Collectors.toSet());
        return repository.findByUserIdOrderByDueDayAscNameAsc(userId).stream()
                .map(bill -> BillResponse.of(bill, month, paid.contains(bill.getId()))).toList();
    }

    @Transactional
    BillResponse create(UUID userId, BillRequest request) {
        return write(userId, new Bill(userId), request);
    }

    @Transactional
    BillResponse save(UUID userId, UUID id, BillRequest request) {
        return write(userId, find(userId, id), request);
    }

    /** What was paid stays as a transaction. */
    @Transactional
    void delete(UUID userId, UUID id) {
        repository.delete(find(userId, id));
    }

    /** BR-FIN-6: once a month; deleting the transaction makes the bill unpaid again. */
    @Transactional
    TransactionResponse pay(UUID userId, UUID id, PaymentRequest request) {
        Bill bill = find(userId, id);
        rules.requireNotFuture(userId, request.date());
        if (isPaid(bill, YearMonth.from(request.date()))) {
            throw new ApiException(HttpStatus.CONFLICT, "bill.paid", "The bill is already paid this month");
        }
        return TransactionResponse.of(transactions.save(Transaction.payment(bill, request.amount(), request.date())));
    }

    private BillResponse write(UUID userId, Bill bill, BillRequest request) {
        rules.requireCategory(userId, request.categoryId(), request.type());
        bill.write(request);
        YearMonth month = currentMonth(userId);
        return BillResponse.of(repository.save(bill), month, isPaid(bill, month));
    }

    private boolean isPaid(Bill bill, YearMonth month) {
        return transactions.existsByBillIdAndDateBetween(bill.getId(), month.atDay(1), month.atEndOfMonth());
    }

    private YearMonth currentMonth(UUID userId) {
        return YearMonth.from(calendars.of(userId).today());
    }

    private Bill find(UUID userId, UUID id) {
        return repository.findByIdAndUserId(id, userId).orElseThrow(ApiException::notFound);
    }
}
