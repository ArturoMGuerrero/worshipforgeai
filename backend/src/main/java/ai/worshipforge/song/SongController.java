package ai.worshipforge.song;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/songs")
public class SongController {

    private final SongRepository repository;

    public SongController(SongRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<Song> list(
            @RequestHeader(name = "X-Church-Id") UUID churchId,
            @RequestParam(defaultValue = "") String query
    ) {
        if (query.isBlank()) {
            return repository.findAllByChurchIdOrderByTitle(churchId);
        }
        return repository.findByChurchIdAndTitleContainingIgnoreCaseOrChurchIdAndArtistContainingIgnoreCaseOrderByTitle(
                churchId, query, churchId, query
        );
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Song create(
            @RequestHeader(name = "X-Church-Id") UUID churchId,
            @Valid @RequestBody SongRequest request
    ) {
        return repository.save(new Song(
                churchId,
                request.title(),
                request.artist(),
                request.key(),
                request.bpm(),
                request.tags() == null ? List.of() : request.tags(),
                request.slides()
        ));
    }

    @PutMapping("/{songId}")
    public Song update(
            @RequestHeader(name = "X-Church-Id") UUID churchId,
            @PathVariable UUID songId,
            @Valid @RequestBody SongRequest request
    ) {
        Song song = repository.findById(songId)
                .filter(item -> item.getChurchId().equals(churchId))
                .orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Song not found"
                ));
        song.update(
                request.title(),
                request.artist(),
                request.key(),
                request.bpm(),
                request.tags() == null ? List.of() : request.tags(),
                request.slides()
        );
        return repository.save(song);
    }
}
