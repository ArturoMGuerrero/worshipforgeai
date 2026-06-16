package ai.worshipforge.serviceplan;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "service_plans")
public class ServicePlan {

    @Id
    @GeneratedValue
    private UUID id;

    @Column(name = "church_id", nullable = false)
    private UUID churchId;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private LocalDateTime startsAt;

    @Column(nullable = false)
    private String location;

    @Column(nullable = false)
    private String leader;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PlanStatus status;

    @OneToMany(mappedBy = "servicePlan", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @OrderBy("position ASC")
    private List<ServiceItem> items = new ArrayList<>();

    protected ServicePlan() {
    }

    public ServicePlan(UUID churchId, String title, LocalDateTime startsAt, String location, String leader, PlanStatus status) {
        this.churchId = churchId;
        this.title = title;
        this.startsAt = startsAt;
        this.location = location;
        this.leader = leader;
        this.status = status;
    }

    public void addItem(ServiceItem item) {
        item.attachTo(this);
        items.add(item);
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

    public LocalDateTime getStartsAt() {
        return startsAt;
    }

    public String getLocation() {
        return location;
    }

    public String getLeader() {
        return leader;
    }

    public PlanStatus getStatus() {
        return status;
    }

    public List<ServiceItem> getItems() {
        return List.copyOf(items);
    }
}
