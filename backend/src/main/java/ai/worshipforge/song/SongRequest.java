package ai.worshipforge.song;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;

import java.util.List;

public record SongRequest(
        @NotBlank String title,
        @NotBlank String artist,
        @NotBlank String key,
        @Min(20) @Max(300) int bpm,
        List<String> tags,
        @NotEmpty List<@NotBlank String> slides
) {
}
