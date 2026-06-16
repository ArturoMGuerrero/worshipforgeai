package ai.worshipforge.song;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface SongRepository extends JpaRepository<Song, UUID> {
    List<Song> findAllByChurchIdOrderByTitle(UUID churchId);

    List<Song> findByChurchIdAndTitleContainingIgnoreCaseOrChurchIdAndArtistContainingIgnoreCaseOrderByTitle(
            UUID titleChurchId,
            String title,
            UUID artistChurchId,
            String artist
    );
}
