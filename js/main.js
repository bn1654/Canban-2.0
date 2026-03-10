Vue.component('cardform', {
    template: `
    <form @submit.prevent="onSubmit" class="card-form">
    <h1>Ввод карточки</h1>
    <p v-if="errors.length">
    <b>Пожалуйста, исправьте ошибку(и):</b>
    <ul>
    <li v-for="error in errors">{{ error }}</li>
    </ul>
    </p>
    <p><label for="name">Заголовок</label>
    <input name="name" type="text" v-model="name">
    </p>
    <p class="todo-input">
    <label for="name">Описание задачи</label>
    <input name="desc" type="textarea" v-model="description">
    </p>
    <p class="deadline-input">
    <label for="name">Дедлайн задачи</label>
    <input name="desc" type="date" v-model="deadline">
    </p>
    <input type="submit" value="Добавить карточку"  :disabled="!can_add">
    </p>
    </form>
    `,
    data(){ 
       return { name: null,
        description: null,
        deadline: null,
        errors: [],
        can_add: true
    }
    },
    methods: {
        onSubmit(){
            this.errors = [];
            if(this.name){
            
            let cardInfo = {
                id: Date.now() + Math.random(),
                name: this.name,
                desc: this.description,
                deadline: this.deadline,
                added_date: new Date(),
                edited: null
            };
            eventTire.$emit('card-submit', cardInfo);
            this.name = null;
        } else {
            if(!this.name) this.errors.push("Укажите заголовок.");
        }
        },
    },
    mounted(){
        eventTire.$on('second-full', () => {this.can_add = false});
        eventTire.$on('second-not-full', () => {this.can_add = true})
    }
}
)



Vue.component('card', {
    props: {
        cardinfo: {
            type: Object,
            required: true
        },
        completed: {
            type: Array,
            required: false,
            default: () => []
        },
        currentColumn: {
            type: Number,
            required: true
        },
        disabledCol: {
            type: Boolean,
            required: false
        },
        completetime: {
            type: Date,
            required: false
        }
    },
    template:  `
    <div class="card">
        <div v-if="!editing">
            <div class="card-info">
                <span class="card-name">{{ cardinfo.name }}</span>
            </div>
            <div>
                <p>{{cardinfo.desc}}</p>
            </div>
        </div>
        <form v-else @submit.prevent="onEditSubmit">
            <div class="card-info">
                <span class="card-name"><input name="name" type="text" v-model="cardinfo.name"></span>
            </div>
            <div>
                <p><input name="description" type="textarea" v-model="cardinfo.desc"></p>
            </div>
            <input type="submit" value='Подтвердить'>
        </form>
        <div class="card-list">
            <div>
                Добавлено {{ cardinfo.added_date.getDate() + '-' + (cardinfo.added_date.getMonth()+1) + '-' + cardinfo.added_date.getFullYear() + ' at ' +  cardinfo.added_date.getHours() + ':' + cardinfo.added_date.getMinutes()}}
                Дедлайн {{ deadline.getDate() + '-' + (deadline.getMonth()+1) + '-' + deadline.getFullYear() }}
                <span v-if="cardinfo.edited">Отредактировано {{ cardinfo.edited.getDate() + '-' + (cardinfo.edited.getMonth()+1) + '-' + cardinfo.edited.getFullYear() + ' at ' +  cardinfo.edited.getHours() + ':' + cardinfo.edited.getMinutes()}}</span>
            </div>
            <div>
            <form @submit.prevent="onDeleteSubmit">
                <input type="submit" value='Удалить'>
            </form>
            <form v-show="!editing" @submit.prevent="onEdit">
                <input type="submit" value='Редактировать'>
            </form>
            </div>
        </div>
    </div>
    `,
    data(){
        return {
            deadline: new Date(this.cardinfo.deadline),
            editing: false
        }
    },
    methods:{
    onDeleteSubmit(){
        eventTire.$emit('delete-card', this.cardinfo)
        },
    onEditSubmit(){
        if(this.cardinfo.name && this.cardinfo.desc){
            this.cardinfo.edited = new Date();
            this.editing = false;
            eventTire.$emit('edit-card', this.cardinfo);
        }
        },
    onEdit(){
        this.editing = true;
    },
},
    
    mounted(){
        this.halfHandler = (data) => {
            if (data.cardId === this.cardinfo.id && this.currentColumn == 1) {
                let movinCard = {
                    cardInfo: this.cardinfo,
                    completedTasks: data.completedTasks
                }
                eventTire.$emit('move-card-in-second', movinCard);
            }
        };
        
        this.allHandler = (data) => {
            if (data.cardId === this.cardinfo.id && this.currentColumn == 2) {
                let movinCard = {
                    cardInfo: this.cardinfo,
                    completedTasks: data.completedTasks,
                    completeTime: new Date()
                }
                eventTire.$emit('move-card-in-third', movinCard);
            }
        };
        
        eventTire.$on('half-tasks-completed', this.halfHandler);
        eventTire.$on('all-tasks-completed', this.allHandler);
    },
    
    beforeDestroy() {
        eventTire.$off('half-tasks-completed', this.halfHandler);
        eventTire.$off('all-tasks-completed', this.allHandler);
    }
});

Vue.component('cardcolumn', {
    props: {
        columnid: {
            type: Number,
            required: true
        }
    },
    template: `
    <div class="card-column">
    <h1>Карточек: {{cards.length}} </h1>
    <div class="cards">
    <div v-for="card of cards">
     <card  v-if="columnid == 1"
            :key="'col1-' + card.id"
            :cardinfo="card"
            :currentColumn="1"
            :disabledCol='disabled'
        ></card>
        
        <card  v-else-if="columnid == 2"
            :key="'col' + columnid + '-' + card.cardInfo.id"
            :cardinfo="card.cardInfo"
            :completed="card.completedTasks"
            :currentColumn="columnid"
        ></card>
        <card  v-else-if="columnid == 3"
            :key="'col' + columnid + '-' + card.cardInfo.id"
            :cardinfo="card.cardInfo"
            :completed="card.completedTasks"
            :currentColumn="columnid"
            :completetime="card.completeTime"
        ></card>
    </div>
    </div>
    </div>
    `,
    data(){
       return{ 
        cards: [],
        disabled: false
       }
    },
    methods: {
        findCardIndexInFirstColumn(cardInfo) {
            return this.cards.findIndex(card => card.id === cardInfo.id)
        },
        findCardIndexInThatColumn(cardInfo) {
            return this.cards.findIndex(card => card.cardInfo.id === cardInfo.id)
        },
        saveData(){
            const key = 'cardsInColumn' + this.columnid;
            const dataToSave = {
                    cards: this.cards,
                    columnid: this.columnid
                };
                sessionStorage.setItem(key, JSON.stringify(dataToSave));
        }
    },
    mounted(){
        eventTire.$on('card-submit', cardInfo => {
            if(this.columnid == 1)
            this.cards.push(cardInfo);

        }),
        eventTire.$on('move-card-in-second', movinCard => {
            if(this.columnid == 1)
            {
                const removeIndex = this.findCardIndexInFirstColumn(movinCard.cardInfo);
                    this.cards.splice(removeIndex, 1);
                    
            }

            

            if(this.cards.length < 5 && this.columnid == 2)
            {  const exists = this.cards.some(item => item.cardInfo.id === movinCard.cardInfo.id);
                if (!exists)
                this.cards.push({cardInfo: movinCard.cardInfo, completedTasks: movinCard.completedTasks});
            };

            if(this.cards.length >= 5 && this.columnid == 2){
                eventTire.$emit('second-full')
            }
        });
        eventTire.$on('move-card-in-third', movinCard => {
            
            if(this.columnid == 2)
            {
                const removeIndex = this.findCardIndexInThatColumn(movinCard.cardInfo);
                this.cards.splice(removeIndex, 1);
                eventTire.$emit('second-not-full');
            }

            

           if(this.columnid == 3){  
        const exists = this.cards.some(item => item.cardInfo.id === movinCard.cardInfo.id);
        

        if (!exists) {
            this.cards.push({cardInfo: movinCard.cardInfo, completedTasks: movinCard.completedTasks, completeTime: movinCard.completeTime});
            
        } else {
            console.log('Дублирование предотвращено');
        }}
        });
        eventTire.$on('second-full', () => {
            if(this.columnid == 1){
                this.disabled = true
            };
        });
        eventTire.$on('second-not-full', () => {
            if(this.columnid == 1){
                this.disabled = false
            };
        });
        eventTire.$on('delete-card', cardinfo => {
            let removeIndex;
            if(this.columnid == 1)
            removeIndex = this.findCardIndexInFirstColumn(cardinfo);
            else
            removeIndex = this.findCardIndexInThatColumn(cardinfo);
            if(removeIndex != -1)
            this.cards.splice(removeIndex, 1);
            if(this.columnid == 2)
            eventTire.$emit('second-not-full');
            })
    },
    watch: {
        cards: {
            handler() {
                this.saveData()
                if(this.cards.length >= 5 && this.columnid == 2){
                eventTire.$emit('second-full')
            }
            },
            deep: true
        }
    },
    created() {
        const key = 'cardsInColumn' + this.columnid;
        const savedData = sessionStorage.getItem(key);
        if(savedData)
        {
        let parsed = JSON.parse(savedData);
        if (parsed.cards) {
            parsed.cards = parsed.cards.map(card => {
                if (card.added_date) {
                    card.added_date = new Date(card.added_date);
                }
                if (card.deadline) {
                    card.deadline = new Date(card.deadline);
                }
                console.log(card.edited)
                if (card.edited) {
                    card.edited = new Date(card.edited);
                }
                return card;
            });
        }
        this.cards = parsed.cards;
        }

        

        const dataToSave = {
                    cards: this.cards,
                    columnid: this.columnid
                };
        sessionStorage.setItem('cardsInColumn', JSON.stringify(dataToSave));
        
    }
})

let eventTire = new Vue()

let canban = new Vue({
    el: ".canban"
})