package ai.worshipforge.song;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "songs")
public class Song {

    @Id
    @GeneratedValue
    private UUID id;

    @Column(name = "church_id", nullable = false)
    private UUID churchId;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String artist;

    @Column(name = "musical_key", nullable = false, length = 8)
    private String key;

    @Column(nullable = false)
    private int bpm;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "song_tags", joinColumns = @JoinColumn(name = "song_id"))
    @Column(name = "tag")
    @OrderColumn(name = "position")
    private List<String> tags = new ArrayList<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "song_slides", joinColumns = @JoinColumn(name = "song_id"))
    @Column(name = "content", length = 2000)
    @OrderColumn(name = "position")
    private List<String> slides = new ArrayList<>();

    protected Song() {
    }

    public Song(UUID churchId, String title, String artist, String key, int bpm, List<String> tags, List<String> slides) {
        this.churchId = churchId;
        this.title = title;
        this.artist = artist;
        this.key = key;
        this.bpm = bpm;
        this.tags = new ArrayList<>(tags);
        this.slides = new ArrayList<>(slides);
    }

    public void update(String title, String artist, String key, int bpm, List<String> tags, List<String> slides) {
        this.title = title;
        this.artist = artist;
        this.key = key;
        this.bpm = bpm;
        this.tags.clear();
        this.tags.addAll(tags);
        this.slides.clear();
        this.slides.addAll(slides);
    }

    public UUID getId() {
        return id;
    }

    public UUID getChurchId() {
        return churchId;
    }

    public String getTitle() {
        return title;
    }

    public String getArtist() {
        return artist;
    }

    public String getKey() {
        return key;
    }

    public int getBpm() {
        return bpm;
    }

    public List<String> getTags() {
        return List.copyOf(tags);
    }

    public List<String> getSlides() {
        return List.copyOf(slides);
    }
}
