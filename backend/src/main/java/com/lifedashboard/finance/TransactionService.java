package com.lifedashboard.finance;

import com.lifedashboard.common.error.ApiException;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
class TransactionService {

    private final TransactionRepository repository;
    private final MoneyRules rules;

    TransactionService(TransactionRepository repository, MoneyRules rules) {
        this.repository = repository;
        this.rules = rules;
    }

    @Transactional
    TransactionResponse create(UUID userId, TransactionRequest request) {
        return write(userId, new Transaction(userId), request);
    }

    @Transactional
    TransactionResponse save(UUID userId, UUID id, TransactionRequest request) {
        return write(userId, find(userId, id), request);
    }

    @Transactional
    void delete(UUID userId, UUID id) {
        repository.delete(find(userId, id));
    }

    private TransactionResponse write(UUID userId, Transaction transaction, TransactionRequest request) {
        rules.requireNotFuture(userId, request.date());
        rules.requireCategory(userId, request.categoryId(), request.type());
        transaction.write(request);
        return TransactionResponse.of(repository.save(transaction));
    }

    private Transaction find(UUID userId, UUID id) {
        return repository.findByIdAndUserId(id, userId).orElseThrow(ApiException::notFound);
    }
}
