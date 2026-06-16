package ai.worshipforge.serviceplan;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.util.UUID;

@Entity
@Table(name = "service_items")
public class ServiceItem {

    @Id
    @GeneratedValue
    private UUID id;

    @JsonIgnore
    @ManyToOne(optional = false)
    @JoinColumn(name = "service_plan_id")
    private ServicePlan servicePlan;

    @Column(name = "church_id", nullable = false)
    private UUID churchId;

    @Column(nullable = false)
    private int position;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ServiceItemType type;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String detail;

    @Column(nullable = false)
    private int durationSeconds;

    protected ServiceItem() {
    }

    public ServiceItem(int position, ServiceItemType type, String title, String detail, int durationSeconds) {
        this.position = position;
        this.type = type;
        this.title = title;
        this.detail = detail;
        this.durationSeconds = durationSeconds;
    }

    void attachTo(ServicePlan servicePlan) {
        this.servicePlan = servicePlan;
        this.churchId = servicePlan.getChurchId();
    }

    public UUID getId() {
        return id;
    }

    public UUID getChurchId() {
        return churchId;
    }

    public int getPosition() {
        return position;
    }

    public ServiceItemType getType() {
        return type;
    }

    public String getTitle() {
        return title;
    }

    public String getDetail() {
        return detail;
    }

    public int getDurationSeconds() {
        return durationSeconds;
    }
}
