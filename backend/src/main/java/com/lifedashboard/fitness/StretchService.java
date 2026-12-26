package com.lifedashboard.fitness;

import com.lifedashboard.common.error.ApiException;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class StretchService {

    private final StretchRepository repository;

    StretchService(StretchRepository repository) {
        this.repository = repository;
    }

    List<StretchResponse> list(UUID userId) {
        return repository.findByUserId(userId).stream().map(StretchResponse::of)
                .sorted(Comparator.comparing(StretchResponse::name, String.CASE_INSENSITIVE_ORDER)).toList();
    }

    @Transactional
    StretchResponse create(UUID userId, StretchRequest request) {
        Stretch stretch = new Stretch(userId);
        stretch.write(request);
        return StretchResponse.of(repository.save(stretch));
    }

    @Transactional
    StretchResponse save(UUID userId, UUID id, StretchRequest request) {
        Stretch stretch = find(userId, id);
        stretch.write(request);
        return StretchResponse.of(stretch);
    }

    @Transactional
    void delete(UUID userId, UUID id) {
        repository.delete(find(userId, id));
    }

    /** Adds the stretches whose name is not there yet. Returns how many. */
    @Transactional
    public int importNew(UUID userId, List<StretchRequest> stretches) {
        Set<String> names = new HashSet<>();
        repository.findByUserId(userId).forEach(stretch -> names.add(stretch.getName().toLowerCase()));
        int added = 0;
        for (StretchRequest stretch : stretches) {
            if (names.add(stretch.name().strip().toLowerCase())) {
                create(userId, stretch);
                added++;
            }
        }
        return added;
    }

    private Stretch find(UUID userId, UUID id) {
        return repository.findByIdAndUserId(id, userId).orElseThrow(ApiException::notFound);
    }
}
