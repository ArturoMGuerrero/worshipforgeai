package ai.worshipforge.serviceplan;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;
import java.util.List;

public record ServicePlanRequest(
        @NotBlank String title,
        @NotNull LocalDateTime startsAt,
        @NotBlank String location,
        @NotBlank String leader,
        List<@Valid ItemRequest> items
) {
    public record ItemRequest(
            @NotNull ServiceItemType type,
            @NotBlank String title,
            @NotBlank String detail,
            @Min(0) int durationSeconds
    ) {
    }
}
